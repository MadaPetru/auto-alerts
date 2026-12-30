import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { IS_DEMO } from '@/lib/config';
import { applyPendingMarketing } from '@/lib/marketing-consent';
import type { AppLocale } from '@/locales/types';
import type { Profile } from '@/lib/types';
import { can, type Entitlement } from '@/lib/entitlements';

type AuthContextValue = {
  profile: Profile | null;
  ready: boolean;
  isDemo: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    displayName: string,
    locale: AppLocale,
    marketingOptIn?: boolean,
  ) => Promise<void>;
  signInGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  setProfileLocale: (locale: AppLocale) => Promise<void>;
  setMarketingOptIn: (marketingOptIn: boolean) => Promise<void>;
  deleteAccount: () => Promise<void>;
  can: (need: Entitlement) => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function getApi() {
  const mod = await import('@/lib/api');
  return mod.api;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    const api = await getApi();
    const next = await applyPendingMarketing(await api.getSession());
    setProfile(next);
  }, []);

  useEffect(() => {
    let mounted = true;
    let unsubscribe = () => {};

    (async () => {
      try {
        const api = await getApi();
        try {
          const next = await applyPendingMarketing(await api.getSession());
          if (mounted) setProfile(next);
        } catch {
          if (mounted) setProfile(null);
        }
        const { getSupabase } = await import('@/lib/supabase');
        const supabase = getSupabase();
        const sub = supabase?.auth.onAuthStateChange(() => {
          void refresh();
        });
        unsubscribe = () => {
          sub?.data.subscription.unsubscribe();
        };
      } finally {
        if (mounted) setReady(true);
      }
    })();

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [refresh]);

  const value = useMemo<AuthContextValue>(
    () => ({
      profile,
      ready,
      isDemo: IS_DEMO,
      signIn: async (email, password) => {
        const api = await getApi();
        setProfile(await api.signIn(email, password));
      },
      signUp: async (email, password, displayName, locale, marketingOptIn = false) => {
        const api = await getApi();
        setProfile(await api.signUp(email, password, displayName, locale, marketingOptIn));
      },
      signInGoogle: async () => {
        if (IS_DEMO) throw new Error('GOOGLE_DEMO');
        const { signInWithGoogle } = await import('@/lib/auth/oauth');
        await signInWithGoogle();
        if (Platform.OS !== 'web') await refresh();
      },
      signOut: async () => {
        const api = await getApi();
        await api.signOut();
        setProfile(null);
      },
      refresh,
      setProfileLocale: async (locale) => {
        const api = await getApi();
        await api.updateLocale(locale);
        setProfile((current) => (current ? { ...current, locale } : current));
      },
      setMarketingOptIn: async (marketingOptIn) => {
        const api = await getApi();
        await api.updateMarketingOptIn(marketingOptIn);
        setProfile((current) => (current ? { ...current, marketingOptIn } : current));
      },
      deleteAccount: async () => {
        const api = await getApi();
        await api.deleteAccount();
        setProfile(null);
      },
      can: (need) => can(profile?.entitlements, need),
    }),
    [profile, ready, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
