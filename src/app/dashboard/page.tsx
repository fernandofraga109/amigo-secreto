import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { DashboardClient } from './DashboardClient';

export default async function DashboardPage() {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch user's groups with member count
  const { data: memberships } = await supabase
    .from('group_members')
    .select(`
      role,
      groups (
        id,
        name,
        description,
        invite_code,
        money_limit,
        currency,
        reveal_date,
        draw_done,
        created_at
      )
    `)
    .eq('user_id', user.id)
    .order('joined_at', { ascending: false });

  // Fetch profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  const groups = memberships?.map((m: any) => ({
    ...m.groups,
    userRole: m.role,
  })) ?? [];

  return (
    <DashboardClient
      user={{ email: user.email, display_name: profile?.display_name ?? '' }}
      groups={groups}
    />
  );
}
