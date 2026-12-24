'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Copy, Check, Users, Gift, Calendar,
  DollarSign, Shuffle, Crown, ExternalLink, Plus,
  Trash2, Sparkles, User, Loader2
} from 'lucide-react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { AddSuggestionModal } from '@/components/group/AddSuggestionModal';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Group, GroupMember, GiftSuggestion, Profile } from '@/types/database';

type GroupDetailClientProps = {
  user: { id: string; email?: string; display_name: string };
  group: Group;
  members: (GroupMember & { profiles: Profile })[];
  currentMember: GroupMember & { profiles: Profile };
  suggestions: GiftSuggestion[];
};

export function GroupDetailClient({
  user,
  group,
  members,
  currentMember,
  suggestions,
}: GroupDetailClientProps) {
  const t = useTranslations('group');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [showAddSuggestion, setShowAddSuggestion] = useState(false);
  const [drawLoading, setDrawLoading] = useState(false);
  const [showDrawConfirm, setShowDrawConfirm] = useState(false);

  const isAdmin = currentMember.role === 'admin';
  const matchedUser = currentMember.assigned_to
    ? members.find((m) => m.user_id === currentMember.assigned_to)
    : null;

  const mySuggestions = suggestions.filter((s) => s.user_id === user.id);
  const matchSuggestions = matchedUser
    ? suggestions.filter((s) => s.user_id === matchedUser.user_id)
    : [];

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(group.invite_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDraw = async () => {
    setDrawLoading(true);
    try {
      const response = await fetch('/api/draw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId: group.id }),
      });

      if (!response.ok) {
        const data = await response.json();
        alert(data.error || 'Error performing draw');
      } else {
        router.refresh();
      }
    } catch {
      alert('Error performing draw');
    }
    setDrawLoading(false);
    setShowDrawConfirm(false);
  };

  const handleDeleteSuggestion = async (id: string) => {
    const supabase = createClient();
    await supabase.from('gift_suggestions').delete().eq('id', id);
    router.refresh();
  };

  const handleLeaveGroup = async () => {
    if (!confirm(t('leaveGroup') + '?')) return;
    const supabase = createClient();
    await supabase
      .from('group_members')
      .delete()
      .eq('group_id', group.id)
      .eq('user_id', user.id);
    router.push('/dashboard');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Back button */}
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-muted hover:text-foreground transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          {tCommon('back')}
        </Link>

        {/* Group header */}
        <div className="card mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <h1 className="text-2xl font-bold">{group.name}</h1>
            {isAdmin && (
              <span className="badge-primary flex items-center gap-1 w-fit">
                <Crown className="w-3 h-3" />
                {t('admin')}
              </span>
            )}
          </div>

          {group.description && (
            <p className="text-muted mb-4">{group.description}</p>
          )}

          <div className="grid sm:grid-cols-3 gap-4 mb-4">
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-primary" />
              <span>{formatDate(group.reveal_date)}</span>
            </div>
            {group.money_limit && (
              <div className="flex items-center gap-2 text-sm">
                <DollarSign className="w-4 h-4 text-primary" />
                <span>{formatCurrency(group.money_limit, group.currency)}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm">
              <Users className="w-4 h-4 text-primary" />
              <span>{members.length} {tCommon('members')}</span>
            </div>
          </div>

          {/* Invite code — hidden after draw */}
          {!group.draw_done && (
            <>
              <div className="flex items-center gap-3 p-3 bg-surface rounded-theme border border-border">
                <span className="text-sm text-muted">{t('inviteCode')}:</span>
                <code className="text-lg font-mono font-bold text-primary tracking-widest">
                  {group.invite_code}
                </code>
                <button
                  onClick={handleCopyCode}
                  className="ml-auto text-muted hover:text-primary transition-colors"
                  title={tCommon('copy')}
                >
                  {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-xs text-muted mt-1">{t('inviteCodeHelp')}</p>
            </>
          )}
        </div>

        {/* Your Match */}
        {group.draw_done && (
          <div className="card mb-6 border-primary border-2">
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-primary" />
              {t('yourMatch')}
            </h2>
            {matchedUser ? (
              <div className="flex items-center gap-4 p-4 bg-primary-light rounded-theme">
                <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center text-white text-xl font-bold">
                  {matchedUser.profiles.display_name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm text-muted">{t('yourMatchReveal')}</p>
                  <p className="text-2xl font-bold text-primary">
                    {matchedUser.profiles.display_name}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-muted">{t('noMatchYet')}</p>
            )}

            {/* Match's suggestions */}
            {matchSuggestions.length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-medium text-muted mb-3">
                  {t('matchSuggestions', { name: matchedUser?.profiles.display_name })}
                </h3>
                <div className="space-y-2">
                  {matchSuggestions.map((s) => (
                    <div key={s.id} className="flex items-center justify-between p-3 bg-surface rounded-theme border border-border">
                      <div>
                        <p className="font-medium">{s.title}</p>
                        {s.price_estimate && (
                          <p className="text-sm text-muted">
                            ~{formatCurrency(s.price_estimate, group.currency)}
                          </p>
                        )}
                        {s.notes && <p className="text-sm text-muted">{s.notes}</p>}
                      </div>
                      {s.url && (
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:text-primary-hover transition-colors"
                        >
                          <ExternalLink className="w-5 h-5" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Draw button (admin only) */}
        {isAdmin && !group.draw_done && (
          <div className="card mb-6">
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <Shuffle className="w-5 h-5 text-primary" />
              Sorteio
            </h2>
            {members.length < 3 ? (
              <p className="text-muted text-sm">{t('minMembers')}</p>
            ) : showDrawConfirm ? (
              <div className="space-y-3">
                <p className="text-sm text-muted">{t('drawConfirm')}</p>
                <div className="flex gap-3">
                  <button
                    onClick={handleDraw}
                    disabled={drawLoading}
                    className="btn-primary flex items-center gap-2"
                  >
                    {drawLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shuffle className="w-4 h-4" />}
                    {drawLoading ? tCommon('loading') : tCommon('confirm')}
                  </button>
                  <button onClick={() => setShowDrawConfirm(false)} className="btn-secondary">
                    {tCommon('cancel')}
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowDrawConfirm(true)}
                className="btn-primary flex items-center gap-2"
              >
                <Shuffle className="w-4 h-4" />
                {t('drawButton')}
              </button>
            )}
          </div>
        )}

        {/* Members list */}
        <div className="card mb-6">
          <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-primary" />
            {t('members')} ({members.length})
          </h2>
          <div className="space-y-3">
            {members.map((member) => (
              <div key={member.id} className="flex items-center gap-3 p-3 bg-surface rounded-theme">
                <div className="w-10 h-10 bg-primary-light rounded-full flex items-center justify-center">
                  {member.profiles.avatar_url ? (
                    <img src={member.profiles.avatar_url} alt="" className="w-10 h-10 rounded-full" />
                  ) : (
                    <User className="w-5 h-5 text-primary" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{member.profiles.display_name}</p>
                </div>
                {member.role === 'admin' && (
                  <span className="badge-primary text-xs flex items-center gap-1">
                    <Crown className="w-3 h-3" />
                    Admin
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* My Suggestions */}
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Gift className="w-5 h-5 text-primary" />
              {t('mySuggestions')}
            </h2>
            <button
              onClick={() => setShowAddSuggestion(true)}
              className="btn-primary text-sm flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              {t('addSuggestion')}
            </button>
          </div>

          {mySuggestions.length === 0 ? (
            <p className="text-muted text-sm text-center py-6">
              {t('suggestions')} — {t('addSuggestion')}!
            </p>
          ) : (
            <div className="space-y-3">
              {mySuggestions.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-3 bg-surface rounded-theme border border-border">
                  <div className="flex-1">
                    <p className="font-medium">{s.title}</p>
                    <div className="flex items-center gap-3 text-sm text-muted mt-1">
                      {s.price_estimate && (
                        <span>~{formatCurrency(s.price_estimate, group.currency)}</span>
                      )}
                      {s.notes && <span>{s.notes}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {s.url && (
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary-hover transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    <button
                      onClick={() => handleDeleteSuggestion(s.id)}
                      className="text-muted hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Leave group */}
        {!isAdmin && (
          <div className="text-center">
            <button onClick={handleLeaveGroup} className="text-red-500 text-sm hover:underline">
              {t('leaveGroup')}
            </button>
          </div>
        )}
      </main>

      {showAddSuggestion && (
        <AddSuggestionModal
          groupId={group.id}
          currency={group.currency}
          onClose={() => setShowAddSuggestion(false)}
        />
      )}
    </div>
  );
}
