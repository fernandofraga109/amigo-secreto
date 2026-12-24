export type Profile = {
  id: string;
  display_name: string;
  avatar_url: string | null;
  locale: 'pt-BR' | 'en';
  theme: 'clean' | 'festive' | 'dark';
  created_at: string;
  updated_at: string;
};

export type Group = {
  id: string;
  name: string;
  description: string | null;
  invite_code: string;
  money_limit: number | null;
  currency: string;
  reveal_date: string;
  draw_done: boolean;
  draw_date: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type MemberRole = 'admin' | 'member';

export type GroupMember = {
  id: string;
  group_id: string;
  user_id: string;
  role: MemberRole;
  assigned_to: string | null;
  joined_at: string;
};

export type GroupMemberWithProfile = GroupMember & {
  profiles: Profile;
};

export type GiftSuggestion = {
  id: string;
  user_id: string;
  group_id: string;
  title: string;
  url: string | null;
  price_estimate: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type GroupWithMembers = Group & {
  group_members: GroupMemberWithProfile[];
  member_count?: number;
};
