'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Save, Check } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';
import { createClient } from '@/lib/supabase/client';
import type { Profile } from '@/types/database';

export default function SettingsPage() {
  const t = useTranslations('settings');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [locale, setLocale] = useState('pt-BR');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (data) {
        setProfile(data);
        setDisplayName(data.display_name);
        setLocale(data.locale);
      }
      setLoading(false);
    };

    loadProfile();
  }, [router]);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);

    const supabase = createClient();
    await supabase
      .from('profiles')
      .update({
        display_name: displayName,
        locale,
      })
      .eq('id', profile.id);

    // Set locale cookie so next-intl picks it up
    document.cookie = `locale=${locale};path=/;max-age=${60 * 60 * 24 * 365};SameSite=Lax`;

    setSaving(false);
    setSaved(true);

    // Reload to apply the new language across the app
    if (locale !== profile.locale) {
      window.location.reload();
      return;
    }

    setTimeout(() => setSaved(false), 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted">{tCommon('loading')}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={profile ? { display_name: profile.display_name } : null} />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold mb-8">{t('title')}</h1>

        {/* Profile */}
        <div className="card mb-6">
          <h2 className="text-lg font-semibold mb-4">{t('profile')}</h2>

          <div className="space-y-5">
            <div>
              <label className="label">{t('displayName')}</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="label">{t('language')}</label>
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value)}
                className="input-field"
              >
                <option value="pt-BR">Português (Brasil)</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </div>

        {/* Theme */}
        <div className="card mb-6">
          <h2 className="text-lg font-semibold mb-4">{t('theme')}</h2>
          <ThemeSwitcher />
        </div>

        {/* Save button */}
        <div className="flex items-center gap-4">
          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saving ? tCommon('loading') : saved ? t('saved') : tCommon('save')}
          </button>
        </div>
      </main>
    </div>
  );
}
