import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { deviceLocale, i18n, setI18nLocale, type AppLocale } from '@/lib/i18n';

const STORAGE_KEY = 'autoalerts.locale';

function applyDocumentLocale(locale: AppLocale) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
  }
}

type Translate = (key: string, options?: Record<string, string | number>) => string;

type LocaleContextValue = {
  locale: AppLocale;
  ready: boolean;
  setLocale: (locale: AppLocale) => Promise<void>;
  t: Translate;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>('ro');
  const [ready, setReady] = useState(true);

  useEffect(() => {
    let mounted = true;
    const applySavedLocale = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        const next: AppLocale = saved === 'en' || saved === 'ro' ? saved : deviceLocale();
        if (!mounted) return;
        setI18nLocale(next);
        applyDocumentLocale(next);
        setLocaleState(next);
      } catch {
        const next = deviceLocale();
        if (!mounted) return;
        setI18nLocale(next);
        applyDocumentLocale(next);
        setLocaleState(next);
      } finally {
        if (mounted) setReady(true);
      }
    };

    // Keep the first client render on Romanian so it matches the static HTML.
    const timeout = setTimeout(() => {
      void applySavedLocale();
    }, 0);

    return () => {
      mounted = false;
      clearTimeout(timeout);
    };
  }, []);

  const setLocale = useCallback(async (next: AppLocale) => {
    setI18nLocale(next);
    applyDocumentLocale(next);
    setLocaleState(next);
    await AsyncStorage.setItem(STORAGE_KEY, next);
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      ready,
      setLocale,
      t: (key, options) => i18n.t(key, { ...options, locale }),
    }),
    [locale, ready, setLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider');
  return ctx;
}
