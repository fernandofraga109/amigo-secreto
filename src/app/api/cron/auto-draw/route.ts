import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { performDraw } from '@/lib/utils';

// This runs as a Vercel Cron Job — uses service role key
export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.DRAW_SECRET_KEY}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Use Supabase admin client for cron
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // Find groups where reveal_date has passed and draw not done
  const { data: groups } = await supabase
    .from('groups')
    .select('id')
    .eq('draw_done', false)
    .lte('reveal_date', new Date().toISOString());

  if (!groups || groups.length === 0) {
    return NextResponse.json({ message: 'No draws needed', count: 0 });
  }

  let drawCount = 0;

  for (const group of groups) {
    // Get members
    const { data: members } = await supabase
      .from('group_members')
      .select('user_id')
      .eq('group_id', group.id);

    if (!members || members.length < 3) continue;

    try {
      const memberIds = members.map((m) => m.user_id);
      const assignments = performDraw(memberIds);

      // Update assignments
      const updatePromises = Array.from(assignments.entries()).map(([userId, assignedTo]) =>
        supabase
          .from('group_members')
          .update({ assigned_to: assignedTo })
          .eq('group_id', group.id)
          .eq('user_id', userId)
      );

      await Promise.all(updatePromises);

      // Mark as drawn
      await supabase
        .from('groups')
        .update({ draw_done: true, draw_date: new Date().toISOString() })
        .eq('id', group.id);

      drawCount++;
    } catch (error) {
      console.error(`Error drawing group ${group.id}:`, error);
    }
  }

  return NextResponse.json({ message: `Drew ${drawCount} groups`, count: drawCount });
}
