-- Fix: infinite recursion in group_members RLS

create or replace function public.is_member_of_group(p_group_id uuid, p_user_id uuid)
returns boolean as $$
  select exists (
    select 1 from public.group_members
    where group_id = p_group_id and user_id = p_user_id
  );
$$ language sql security definer stable;

create or replace function public.is_admin_of_group(p_group_id uuid, p_user_id uuid)
returns boolean as $$
  select exists (
    select 1 from public.group_members
    where group_id = p_group_id and user_id = p_user_id and role = 'admin'
  );
$$ language sql security definer stable;

create or replace function public.user_group_ids(p_user_id uuid)
returns setof uuid as $$
  select group_id from public.group_members where user_id = p_user_id;
$$ language sql security definer stable;

drop policy if exists "Members viewable by group members" on public.group_members;
drop policy if exists "Admins can update members (for draw)" on public.group_members;
drop policy if exists "Groups viewable by members" on public.groups;
drop policy if exists "Group admins can update their groups" on public.groups;
drop policy if exists "Group admins can delete their groups" on public.groups;
drop policy if exists "Suggestions viewable by group members" on public.gift_suggestions;

create policy "Groups viewable by members"
  on public.groups for select to authenticated
  using (id in (select public.user_group_ids(auth.uid())));

create policy "Group admins can update their groups"
  on public.groups for update to authenticated
  using (public.is_admin_of_group(id, auth.uid()));

create policy "Group admins can delete their groups"
  on public.groups for delete to authenticated
  using (public.is_admin_of_group(id, auth.uid()));

create policy "Members viewable by group members"
  on public.group_members for select to authenticated
  using (public.is_member_of_group(group_id, auth.uid()));

create policy "Admins can update members (for draw)"
  on public.group_members for update to authenticated
  using (public.is_admin_of_group(group_id, auth.uid()));

create policy "Suggestions viewable by group members"
  on public.gift_suggestions for select to authenticated
  using (public.is_member_of_group(group_id, auth.uid()));
