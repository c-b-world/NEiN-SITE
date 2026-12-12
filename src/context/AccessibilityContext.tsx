import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AccessibilityPreferences, SupportedLocale, ThemePreference } from '../types/portal';
import { TRANSLATIONS, type TranslationDictionary } from '../lib/i18n';

const STORAGE_KEY = 'nein_portal_a11y_v1';

export const DEFAULT_ACCESSIBILITY_PREFS: AccessibilityPreferences = {
  locale: 'ja',
  theme: 'system',
  highContrast: false,
  monochrome: false,
  fontScale: 100,
  reduceMotion: false,
  reduceGlass: false,
};

interface AccessibilityContextValue {
  prefs: AccessibilityPreferences;
  t: TranslationDictionary;
  resolvedTheme: 'light' | 'dark';
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  setLocale: (locale: SupportedLocale) => void;
  setTheme: (theme: ThemePreference) => void;
  setHighContrast: (value: boolean) => void;
  setMonochrome: (value: boolean) => void;
  setFontScale: (scale: number) => void;
  setReduceMotion: (value: boolean) => void;
  setReduceGlass: (value: boolean) => void;
  resetPrefs: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

function loadStoredPrefs(): AccessibilityPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ACCESSIBILITY_PREFS;
    const parsed = JSON.parse(raw) as Partial<AccessibilityPreferences>;
    const validLocales: SupportedLocale[] = ['ja', 'en', 'zh', 'ko'];
    const validThemes: ThemePreference[] = ['system', 'light', 'dark'];
    return {
      locale: validLocales.includes(parsed.locale as SupportedLocale) ? (parsed.locale as SupportedLocale) : 'ja',
      theme: validThemes.includes(parsed.theme as ThemePreference) ? (parsed.theme as ThemePreference) : 'system',
      highContrast: Boolean(parsed.highContrast),
      monochrome: Boolean(parsed.monochrome),
      fontScale:
        typeof parsed.fontScale === 'number' && parsed.fontScale >= 100 && parsed.fontScale <= 200
          ? Math.round(parsed.fontScale)
          : 100,
      reduceMotion: Boolean(parsed.reduceMotion),
      reduceGlass: Boolean(parsed.reduceGlass),
    };
  } catch {
    return DEFAULT_ACCESSIBILITY_PREFS;
  }
}

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<AccessibilityPreferences>(() => loadStoredPrefs());
  const [systemDark, setSystemDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    prefs.theme === 'system' ? (systemDark ? 'dark' : 'light') : prefs.theme;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.classList.toggle('high-contrast', prefs.highContrast);
    root.classList.toggle('monochrome-mode', prefs.monochrome);
    root.classList.toggle('reduce-motion', prefs.reduceMotion);
    root.classList.toggle('reduce-glass', prefs.reduceGlass);
    root.style.setProperty('--portal-scale', `${prefs.fontScale}%`);
    root.lang = prefs.locale === 'zh' ? 'zh-CN' : prefs.locale;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage quota failure
    }
  }, [prefs, resolvedTheme]);

  const setLocale = useCallback((locale: SupportedLocale) => setPrefs((p) => ({ ...p, locale })), []);
  const setTheme = useCallback((theme: ThemePreference) => setPrefs((p) => ({ ...p, theme })), []);
  const setHighContrast = useCallback((highContrast: boolean) => setPrefs((p) => ({ ...p, highContrast })), []);
  const setMonochrome = useCallback((monochrome: boolean) => setPrefs((p) => ({ ...p, monochrome })), []);
  const setFontScale = useCallback((fontScale: number) => {
    const clamped = Math.min(200, Math.max(100, Math.round(fontScale)));
    setPrefs((p) => ({ ...p, fontScale: clamped }));
  }, []);
  const setReduceMotion = useCallback((reduceMotion: boolean) => setPrefs((p) => ({ ...p, reduceMotion })), []);
  const setReduceGlass = useCallback((reduceGlass: boolean) => setPrefs((p) => ({ ...p, reduceGlass })), []);
  const resetPrefs = useCallback(() => setPrefs(DEFAULT_ACCESSIBILITY_PREFS), []);

  const value = useMemo<AccessibilityContextValue>(
    () => ({
      prefs,
      t: TRANSLATIONS[prefs.locale],
      resolvedTheme,
      panelOpen,
      setPanelOpen,
      setLocale,
      setTheme,
      setHighContrast,
      setMonochrome,
      setFontScale,
      setReduceMotion,
      setReduceGlass,
      resetPrefs,
    }),
    [
      prefs,
      resolvedTheme,
      panelOpen,
      setLocale,
      setTheme,
      setHighContrast,
      setMonochrome,
      setFontScale,
      setReduceMotion,
      setReduceGlass,
      resetPrefs,
    ],
  );

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
}

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used inside AccessibilityProvider');
  return ctx;
}
