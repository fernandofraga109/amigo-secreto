'use client';

import { useState, useEffect, useCallback } from 'react';

export type ThemeName = 'clean' | 'festive' | 'dark';

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeName>('clean');

  useEffect(() => {
    const saved = localStorage.getItem('amigo-secreto-theme') as ThemeName | null;
    if (saved && ['clean', 'festive', 'dark'].includes(saved)) {
      setThemeState(saved);
      document.documentElement.setAttribute('data-theme', saved);
    } else {
      document.documentElement.setAttribute('data-theme', 'clean');
    }
  }, []);

  const setTheme = useCallback((newTheme: ThemeName) => {
    setThemeState(newTheme);
    localStorage.setItem('amigo-secreto-theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  }, []);

  return { theme, setTheme };
}
