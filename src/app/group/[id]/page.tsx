import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { GroupDetailClient } from './GroupDetailClient';

export default async function GroupPage({ params }: { params: { id: string } }) {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Fetch group
  const { data: group } = await supabase
    .from('groups')
    .select('*')
    .eq('id', params.id)
    .single();

  if (!group) notFound();

  // Fetch members with profiles (specify FK to avoid ambiguity with assigned_to)
  const { data: members } = await supabase
    .from('group_members')
    .select('*, profiles!group_members_user_id_fkey(*)')
    .eq('group_id', params.id)
    .order('joined_at');

  // Get current user's membership
  const currentMember = members?.find((m: any) => m.user_id === user.id);
  if (!currentMember) redirect('/dashboard');

  // Fetch gift suggestions
  const { data: suggestions } = await supabase
    .from('gift_suggestions')
    .select('*')
    .eq('group_id', params.id)
    .order('created_at', { ascending: false });

  // Fetch profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return (
    <GroupDetailClient
      user={{ id: user.id, email: user.email, display_name: profile?.display_name ?? '' }}
      group={group}
      members={members ?? []}
      currentMember={currentMember}
      suggestions={suggestions ?? []}
    />
  );
}
