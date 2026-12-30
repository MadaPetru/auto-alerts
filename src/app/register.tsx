import { Link, useRouter } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { HeaderBar } from '@/components/HeaderBar';
import { Button, Card, Field, Screen, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useFeedback } from '@/contexts/FeedbackContext';
import { useLocale } from '@/contexts/LocaleContext';
import { consumePendingGoogle } from '@/lib/auth/pending-google';
import { rememberMarketingChoice } from '@/lib/marketing-consent';
import { pageMetadata } from '@/lib/seo';
import { colors, spacing } from '@/lib/theme';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Creează cont | Auto Alerts',
    description: 'Creează un cont Auto Alerts pentru garaj și alerte de expirare.',
    path: '/register',
  });
}

export default function RegisterScreen() {
  const { t, locale } = useLocale();
  const { profile, ready, signUp, signInGoogle } = useAuth();
  const { notify, run } = useFeedback();
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<'email' | 'google' | null>(null);

  useEffect(() => {
    if (ready && profile) router.replace('/');
  }, [profile, ready, router]);

  useEffect(() => {
    if (!ready || profile) return;
    if (!consumePendingGoogle()) return;
    void registerGoogle(true);
    // Start Google once after the static page hands off to the app shell.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, ready]);

  function requireLegal() {
    if (!accepted) {
      setError(t('auth.needLegal'));
      notify(t('auth.needLegal'), 'error');
      return false;
    }
    setError('');
    return true;
  }

  async function registerEmail() {
    if (!requireLegal()) return;
    setBusy('email');
    const ok = await run(
      t('common.signingUp'),
      async () => {
        await signUp(email, password, displayName, locale, marketing);
        return true;
      },
    );
    setBusy(null);
    if (ok) {
      notify(t('feedback.signedUp'));
      router.replace('/');
      return;
    }
    setError(t('common.error'));
    notify(t('common.error'), 'error');
  }

  async function registerGoogle(skipLegal = false) {
    if (!skipLegal && !requireLegal()) return;
    setBusy('google');
    const ok = await run(
      t('common.signingUp'),
      async () => {
        if (!skipLegal) await rememberMarketingChoice(marketing);
        await signInGoogle();
        return true;
      },
    );
    setBusy(null);
    if (ok) {
      if (Platform.OS === 'web') return;
      notify(t('feedback.signedUp'));
      router.replace('/');
      return;
    }
    setError(t('auth.googleFailed'));
    notify(t('auth.googleFailed'), 'error');
  }

  return (
    <Screen>
      <HeaderBar />
      <Title>{t('common.register')}</Title>
      <Card>
        <Field label={t('auth.displayName')} value={displayName} onChangeText={setDisplayName} />
        <Field label={t('auth.email')} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Field label={t('auth.password')} secureTextEntry value={password} onChangeText={setPassword} />
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: accepted }}
          onPress={() => setAccepted((value) => !value)}
          style={styles.checkRow}
        >
          <View style={[styles.box, accepted && styles.boxOn]} />
          <Text style={styles.checkLabel}>{t('auth.acceptLegal')}</Text>
        </Pressable>
        <View style={styles.legalLinks}>
          <Link href="/legal/terms" style={styles.link}>
            {t('account.terms')}
          </Link>
          <Link href="/legal/privacy" style={styles.link}>
            {t('account.privacy')}
          </Link>
        </View>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: marketing }}
          onPress={() => setMarketing((value) => !value)}
          style={styles.checkRow}
        >
          <View style={[styles.box, marketing && styles.boxOn]} />
          <Text style={styles.checkLabel}>{t('auth.marketingOptIn')}</Text>
        </Pressable>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button
          label={t('common.register')}
          disabled={!accepted || busy !== null}
          loading={busy === 'email'}
          onPress={() => void registerEmail()}
        />
        <Button
          label={t('auth.google')}
          tone="ghost"
          disabled={!accepted || busy !== null}
          loading={busy === 'google'}
          onPress={() => void registerGoogle()}
        />
      </Card>
      <Link href="/login" style={styles.link}>
        {t('auth.hasAccount')}
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { color: colors.danger, fontWeight: '600' },
  link: { color: colors.brand, fontWeight: '700' },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  box: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.brand,
    marginTop: 2,
  },
  boxOn: { backgroundColor: colors.brand },
  checkLabel: { flex: 1, color: colors.ink, lineHeight: 21 },
  legalLinks: { flexDirection: 'row', gap: spacing.md, marginTop: -spacing.sm },
});
