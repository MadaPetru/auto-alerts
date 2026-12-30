import { Link, useRouter } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useState } from 'react';
import { pageMetadata } from '@/lib/seo';

import { StyleSheet, Text } from 'react-native';
import { HeaderBar } from '@/components/HeaderBar';
import { Button, Card, Field, Screen, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useFeedback } from '@/contexts/FeedbackContext';
import { useLocale } from '@/contexts/LocaleContext';
import { colors, spacing } from '@/lib/theme';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Autentificare | Auto Alerts',
    description: 'Intră în contul Auto Alerts pentru garaj și alerte.',
    path: '/login',
  });
}

export default function LoginScreen() {
  const { t } = useLocale();
  const { signIn, signInGoogle } = useAuth();
  const { notify, run } = useFeedback();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<'email' | 'google' | null>(null);

  async function loginEmail() {
    setBusy('email');
    setError('');
    const ok = await run(
      t('common.signingIn'),
      async () => {
        await signIn(email, password);
        return true;
      },
    );
    setBusy(null);
    if (ok) {
      notify(t('feedback.signedIn'));
      router.replace('/');
      return;
    }
    setError(t('auth.invalid'));
    notify(t('auth.invalid'), 'error');
  }

  async function loginGoogle() {
    setBusy('google');
    setError('');
    const ok = await run(
      t('common.signingIn'),
      async () => {
        await signInGoogle();
        return true;
      },
    );
    setBusy(null);
    if (ok) {
      notify(t('feedback.signedIn'));
      router.replace('/');
      return;
    }
    setError(t('common.error'));
    notify(t('common.error'), 'error');
  }

  return (
    <Screen>
      <HeaderBar />
      <Title>{t('common.login')}</Title>
      <Card>
        <Field label={t('auth.email')} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Field label={t('auth.password')} secureTextEntry value={password} onChangeText={setPassword} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button label={t('common.login')} loading={busy === 'email'} disabled={busy !== null} onPress={() => void loginEmail()} />
        <Button
          label={t('auth.google')}
          tone="ghost"
          loading={busy === 'google'}
          disabled={busy !== null}
          onPress={() => void loginGoogle()}
        />
      </Card>
      <Link href="/register" style={styles.link}>
        {t('auth.noAccount')}
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { color: colors.danger, fontWeight: '600' },
  link: { color: colors.brand, fontWeight: '700', marginTop: spacing.sm },
});
