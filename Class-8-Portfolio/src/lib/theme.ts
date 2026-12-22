export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'portfolio-theme';
export const THEME_COLORS: Record<ThemeMode, string> = {
  light: '#f2efec',
  dark: '#312d2a',
};

export function readStoredTheme(): ThemeMode | null {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (value === 'light' || value === 'dark') {
      return value;
    }
    return null;
  } catch {
    return null;
  }
}

export function getPreferredTheme(): ThemeMode {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme: ThemeMode, isExplicitOverride?: boolean): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.colorScheme = theme;

  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  if (metaScheme) {
    const override = isExplicitOverride ?? readStoredTheme() !== null;
    metaScheme.setAttribute('content', override ? theme : 'light dark');
  }

  const metaColor = document.querySelector('meta[name="theme-color"]');
  if (metaColor) {
    metaColor.setAttribute('content', THEME_COLORS[theme]);
  }
}

export function persistTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

/**
 * Synchronous inline script placed in <head> before stylesheets/hydration
 * to eliminate FOUC while respecting stored preference first, then OS preference.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('${THEME_STORAGE_KEY}');var has=s==='light'||s==='dark';var t=has?s:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',t);document.documentElement.style.colorScheme=t;var cs=document.querySelector('meta[name="color-scheme"]');if(cs){cs.setAttribute('content',has?t:'light dark');}var m=document.querySelector('meta[name="theme-color"]');if(m){m.setAttribute('content',t==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}');}}catch(e){var f=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';document.documentElement.setAttribute('data-theme',f);document.documentElement.style.colorScheme=f;}})();`;
