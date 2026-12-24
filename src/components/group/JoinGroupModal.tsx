'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { X, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type JoinGroupModalProps = {
  onClose: () => void;
};

export function JoinGroupModal({ onClose }: JoinGroupModalProps) {
  const t = useTranslations('join');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Find group by invite code
    const { data: group, error: findError } = await supabase
      .from('groups')
      .select('id, draw_done')
      .eq('invite_code', code.toUpperCase().trim())
      .single();

    if (findError || !group) {
      setError(t('notFound'));
      setLoading(false);
      return;
    }

    if (group.draw_done) {
      setError(t('drawn'));
      setLoading(false);
      return;
    }

    // Check if already a member
    const { data: existing } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', group.id)
      .eq('user_id', user.id)
      .single();

    if (existing) {
      setError(t('alreadyMember'));
      setLoading(false);
      return;
    }

    // Join the group
    const { error: joinError } = await supabase
      .from('group_members')
      .insert({
        group_id: group.id,
        user_id: user.id,
        role: 'member',
      });

    if (joinError) {
      setError(joinError.message);
      setLoading(false);
      return;
    }

    router.push(`/group/${group.id}`);
    router.refresh();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="card max-w-md w-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">{t('title')}</h2>
          <button onClick={onClose} className="text-muted hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="input-field text-center text-xl tracking-widest uppercase"
              placeholder={t('codePlaceholder')}
              required
              maxLength={8}
            />
          </div>

          {error && (
            <div className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-theme p-3">
              {error}
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <button type="button" onClick={onClose} className="btn-secondary">
              {tCommon('cancel')}
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? tCommon('loading') : t('joinButton')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
