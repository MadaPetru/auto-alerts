import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { IS_DEMO } from '@/lib/config';
import { signInWithGoogle } from '@/lib/auth/oauth';
import { applyPendingMarketing } from '@/lib/marketing-consent';
import { getSupabase } from '@/lib/supabase';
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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    const next = await applyPendingMarketing(await api.getSession());
    setProfile(next);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const next = await applyPendingMarketing(await api.getSession());
        if (mounted) setProfile(next);
      } finally {
        if (mounted) setReady(true);
      }
    })();

    const supabase = getSupabase();
    const sub = supabase?.auth.onAuthStateChange(() => {
      void refresh();
    });
    return () => {
      mounted = false;
      sub?.data.subscription.unsubscribe();
    };
  }, [refresh]);

  const value = useMemo<AuthContextValue>(
    () => ({
      profile,
      ready,
      isDemo: IS_DEMO,
      signIn: async (email, password) => {
        setProfile(await api.signIn(email, password));
      },
      signUp: async (email, password, displayName, locale, marketingOptIn = false) => {
        setProfile(await api.signUp(email, password, displayName, locale, marketingOptIn));
      },
      signInGoogle: async () => {
        if (IS_DEMO) throw new Error('GOOGLE_DEMO');
        await signInWithGoogle();
        await refresh();
      },
      signOut: async () => {
        await api.signOut();
        setProfile(null);
      },
      refresh,
      setProfileLocale: async (locale) => {
        await api.updateLocale(locale);
        setProfile((current) => (current ? { ...current, locale } : current));
      },
      setMarketingOptIn: async (marketingOptIn) => {
        await api.updateMarketingOptIn(marketingOptIn);
        setProfile((current) => (current ? { ...current, marketingOptIn } : current));
      },
      deleteAccount: async () => {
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
