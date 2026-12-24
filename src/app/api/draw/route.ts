import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { performDraw } from '@/lib/utils';

export async function POST(request: Request) {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { groupId } = await request.json();

  // Check if user is admin of this group
  const { data: membership } = await supabase
    .from('group_members')
    .select('role')
    .eq('group_id', groupId)
    .eq('user_id', user.id)
    .single();

  if (!membership || membership.role !== 'admin') {
    return NextResponse.json({ error: 'Only admins can perform the draw' }, { status: 403 });
  }

  // Check if draw already done
  const { data: group } = await supabase
    .from('groups')
    .select('draw_done')
    .eq('id', groupId)
    .single();

  if (group?.draw_done) {
    return NextResponse.json({ error: 'Draw already performed' }, { status: 400 });
  }

  // Get all members
  const { data: members } = await supabase
    .from('group_members')
    .select('user_id')
    .eq('group_id', groupId);

  if (!members || members.length < 3) {
    return NextResponse.json({ error: 'Need at least 3 members' }, { status: 400 });
  }

  // Perform the draw
  const memberIds = members.map((m) => m.user_id);
  const assignments = performDraw(memberIds);

  // Update all assignments in a transaction-like manner
  const updatePromises = Array.from(assignments.entries()).map(([userId, assignedTo]) =>
    supabase
      .from('group_members')
      .update({ assigned_to: assignedTo })
      .eq('group_id', groupId)
      .eq('user_id', userId)
  );

  await Promise.all(updatePromises);

  // Mark group as drawn
  await supabase
    .from('groups')
    .update({ draw_done: true, draw_date: new Date().toISOString() })
    .eq('id', groupId);

  return NextResponse.json({ success: true });
}
