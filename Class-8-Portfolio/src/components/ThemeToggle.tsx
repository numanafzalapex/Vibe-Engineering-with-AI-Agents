'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  THEME_STORAGE_KEY,
  applyTheme,
  getPreferredTheme,
  persistTheme,
  readStoredTheme,
  type ThemeMode,
} from '@/lib/theme';

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode | null>(null);

  useEffect(() => {
    const stored = readStoredTheme();
    const initial = stored ?? getPreferredTheme();
    setTheme(initial);
    applyTheme(initial, stored !== null);

    // Follow live OS preference changes ONLY when no manual choice is stored
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (readStoredTheme() !== null) return;
      const next: ThemeMode = event.matches ? 'dark' : 'light';
      setTheme(next);
      applyTheme(next, false);
    };

    // Sync theme changes made in other tabs
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      const updated = readStoredTheme();
      const next = updated ?? getPreferredTheme();
      setTheme(next);
      applyTheme(next, updated !== null);
    };

    mq.addEventListener('change', handleMediaChange);
    window.addEventListener('storage', handleStorage);
    return () => {
      mq.removeEventListener('change', handleMediaChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const handleToggle = () => {
    const current =
      theme ??
      (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    const next: ThemeMode = current === 'dark' ? 'light' : 'dark';
    setTheme(next);
    persistTheme(next);
    applyTheme(next, true);
  };

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="neu-icon-btn theme-toggle-btn"
      aria-label="Toggle color theme"
      aria-pressed={theme !== null ? isDark : undefined}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <Sun size={18} className="icon-sun" aria-hidden="true" />
      <Moon size={18} className="icon-moon" aria-hidden="true" />
      <span className="sr-only">
        {isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      </span>
    </button>
  );
}
