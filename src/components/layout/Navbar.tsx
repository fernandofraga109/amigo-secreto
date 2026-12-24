'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Gift, Menu, X, Settings, LogOut, Users } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';

type NavbarProps = {
  user?: { email?: string; display_name?: string } | null;
};

export function Navbar({ user }: NavbarProps) {
  const t = useTranslations();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  return (
    <nav className="border-b border-border bg-surface sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href={user ? '/dashboard' : '/'} className="flex items-center gap-2 text-primary font-bold text-xl">
            <Gift className="w-6 h-6" />
            <span className="festive-emoji">{t('common.appName')}</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-4">
            <ThemeSwitcher />
            {user ? (
              <>
                <Link href="/dashboard" className="text-muted hover:text-foreground transition-colors flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  {t('dashboard.title')}
                </Link>
                <Link href="/settings" className="text-muted hover:text-foreground transition-colors flex items-center gap-1.5">
                  <Settings className="w-4 h-4" />
                  {t('settings.title')}
                </Link>
                <button onClick={handleLogout} className="text-muted hover:text-foreground transition-colors flex items-center gap-1.5">
                  <LogOut className="w-4 h-4" />
                  {t('auth.logout')}
                </button>
              </>
            ) : (
              <Link href="/login" className="btn-primary text-sm">
                {t('auth.login')}
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-foreground p-2"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-border py-4 space-y-3">
            <div className="px-2 pb-3">
              <ThemeSwitcher />
            </div>
            {user ? (
              <>
                <Link href="/dashboard" className="block px-2 py-2 text-foreground hover:text-primary transition-colors" onClick={() => setMenuOpen(false)}>
                  {t('dashboard.title')}
                </Link>
                <Link href="/settings" className="block px-2 py-2 text-foreground hover:text-primary transition-colors" onClick={() => setMenuOpen(false)}>
                  {t('settings.title')}
                </Link>
                <button onClick={handleLogout} className="block w-full text-left px-2 py-2 text-muted hover:text-foreground transition-colors">
                  {t('auth.logout')}
                </button>
              </>
            ) : (
              <Link href="/login" className="block px-2 py-2 btn-primary text-center" onClick={() => setMenuOpen(false)}>
                {t('auth.login')}
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
