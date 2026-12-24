-- ============================================
-- Amigo Secreto - Database Schema
-- ============================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================
-- PROFILES (extends Supabase auth.users)
-- ============================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text not null,
  avatar_url text,
  locale text not null default 'pt-BR',
  theme text not null default 'clean',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', null)
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- GROUPS
-- ============================================
create table public.groups (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  invite_code text not null unique,
  money_limit decimal(10,2),
  currency text not null default 'BRL',
  reveal_date timestamptz not null,
  draw_done boolean not null default false,
  draw_date timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_groups_invite_code on public.groups(invite_code);
create index idx_groups_reveal_date on public.groups(reveal_date);

-- ============================================
-- GROUP MEMBERS
-- ============================================
create type member_role as enum ('admin', 'member');

create table public.group_members (
  id uuid primary key default uuid_generate_v4(),
  group_id uuid references public.groups(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  role member_role not null default 'member',
  assigned_to uuid references public.profiles(id) on delete set null,
  joined_at timestamptz not null default now(),
  unique(group_id, user_id)
);

create index idx_group_members_group on public.group_members(group_id);
create index idx_group_members_user on public.group_members(user_id);

-- ============================================
-- GIFT SUGGESTIONS
-- ============================================
create table public.gift_suggestions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  group_id uuid references public.groups(id) on delete cascade not null,
  title text not null,
  url text,
  price_estimate decimal(10,2),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_gift_suggestions_user_group on public.gift_suggestions(user_id, group_id);

-- ============================================
-- UPDATED_AT TRIGGER
-- ============================================
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.update_updated_at();

create trigger update_groups_updated_at
  before update on public.groups
  for each row execute procedure public.update_updated_at();

create trigger update_gift_suggestions_updated_at
  before update on public.gift_suggestions
  for each row execute procedure public.update_updated_at();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

-- Profiles: users can read any profile, update only their own
alter table public.profiles enable row level security;

create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- Groups: members can view their groups
alter table public.groups enable row level security;

create policy "Groups viewable by members"
  on public.groups for select
  to authenticated
  using (
    id in (select group_id from public.group_members where user_id = auth.uid())
  );

create policy "Authenticated users can create groups"
  on public.groups for insert
  to authenticated
  with check (created_by = auth.uid());

create policy "Group admins can update their groups"
  on public.groups for update
  to authenticated
  using (
    id in (
      select group_id from public.group_members
      where user_id = auth.uid() and role = 'admin'
    )
  );

create policy "Group admins can delete their groups"
  on public.groups for delete
  to authenticated
  using (
    id in (
      select group_id from public.group_members
      where user_id = auth.uid() and role = 'admin'
    )
  );

-- Allow reading group by invite code (for joining)
create policy "Anyone can find group by invite code"
  on public.groups for select
  to authenticated
  using (true);

-- Group Members
alter table public.group_members enable row level security;

create policy "Members viewable by group members"
  on public.group_members for select
  to authenticated
  using (
    group_id in (select group_id from public.group_members where user_id = auth.uid())
  );

create policy "Users can join groups"
  on public.group_members for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Admins can update members (for draw)"
  on public.group_members for update
  to authenticated
  using (
    group_id in (
      select group_id from public.group_members
      where user_id = auth.uid() and role = 'admin'
    )
  );

create policy "Users can leave groups"
  on public.group_members for delete
  to authenticated
  using (user_id = auth.uid());

-- Gift Suggestions
alter table public.gift_suggestions enable row level security;

create policy "Suggestions viewable by group members"
  on public.gift_suggestions for select
  to authenticated
  using (
    group_id in (select group_id from public.group_members where user_id = auth.uid())
  );

create policy "Users can add own suggestions"
  on public.gift_suggestions for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Users can update own suggestions"
  on public.gift_suggestions for update
  to authenticated
  using (user_id = auth.uid());

create policy "Users can delete own suggestions"
  on public.gift_suggestions for delete
  to authenticated
  using (user_id = auth.uid());
