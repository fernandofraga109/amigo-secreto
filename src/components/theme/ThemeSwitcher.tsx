'use client';

import { useTheme, ThemeName } from '@/hooks/useTheme';
import { useTranslations } from 'next-intl';
import { Sun, PartyPopper, Moon } from 'lucide-react';

const themeIcons: Record<ThemeName, typeof Sun> = {
  clean: Sun,
  festive: PartyPopper,
  dark: Moon,
};

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const t = useTranslations('themes');

  const themes: ThemeName[] = ['clean', 'festive', 'dark'];

  return (
    <div className="flex items-center gap-1 bg-surface border border-border rounded-theme p-1">
      {themes.map((themeName) => {
        const Icon = themeIcons[themeName];
        const isActive = theme === themeName;
        return (
          <button
            key={themeName}
            onClick={() => setTheme(themeName)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-all duration-200 ${
              isActive
                ? 'bg-primary text-white shadow-sm'
                : 'text-muted hover:text-foreground hover:bg-surface-hover'
            }`}
            title={t(themeName)}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{t(themeName)}</span>
          </button>
        );
      })}
    </div>
  );
}
