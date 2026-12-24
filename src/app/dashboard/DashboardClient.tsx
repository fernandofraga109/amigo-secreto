'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Plus, UserPlus, Calendar, DollarSign, CheckCircle, Clock, Users } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { CreateGroupModal } from '@/components/group/CreateGroupModal';
import { JoinGroupModal } from '@/components/group/JoinGroupModal';
import { formatCurrency, formatDate } from '@/lib/utils';

type DashboardGroup = {
  id: string;
  name: string;
  description: string | null;
  invite_code: string;
  money_limit: number | null;
  currency: string;
  reveal_date: string;
  draw_done: boolean;
  userRole: string;
};

type DashboardClientProps = {
  user: { email?: string; display_name: string };
  groups: DashboardGroup[];
};

export function DashboardClient({ user, groups }: DashboardClientProps) {
  const t = useTranslations('dashboard');
  const tCommon = useTranslations('common');
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <h1 className="text-3xl font-bold">{t('title')}</h1>
          <div className="flex gap-3">
            <button onClick={() => setShowJoin(true)} className="btn-secondary flex items-center gap-2 text-sm">
              <UserPlus className="w-4 h-4" />
              {t('joinGroup')}
            </button>
            <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" />
              {t('createGroup')}
            </button>
          </div>
        </div>

        {/* Groups grid */}
        {groups.length === 0 ? (
          <div className="card text-center py-16">
            <Users className="w-16 h-16 text-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">{t('noGroups')}</h3>
            <p className="text-muted mb-6">{t('noGroupsHint')}</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
                <Plus className="w-4 h-4" />
                {t('createGroup')}
              </button>
              <button onClick={() => setShowJoin(true)} className="btn-secondary flex items-center gap-2">
                <UserPlus className="w-4 h-4" />
                {t('joinGroup')}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => (
              <Link key={group.id} href={`/group/${group.id}`} className="card group cursor-pointer">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">
                    {group.name}
                  </h3>
                  {group.draw_done ? (
                    <span className="badge-success flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      {t('drawn')}
                    </span>
                  ) : (
                    <span className="badge-warning flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {t('pending')}
                    </span>
                  )}
                </div>

                {group.description && (
                  <p className="text-muted text-sm mb-3 line-clamp-2">{group.description}</p>
                )}

                <div className="space-y-2 text-sm text-muted">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{t('revealDate')}: {formatDate(group.reveal_date)}</span>
                  </div>
                  {group.money_limit && (
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      <span>{t('moneyLimit')}: {formatCurrency(group.money_limit, group.currency)}</span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      {showCreate && <CreateGroupModal onClose={() => setShowCreate(false)} />}
      {showJoin && <JoinGroupModal onClose={() => setShowJoin(false)} />}
    </div>
  );
}
