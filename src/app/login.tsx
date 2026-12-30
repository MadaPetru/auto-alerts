import { Link, useRouter } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useState } from 'react';
import { pageMetadata } from '@/lib/seo';

import { StyleSheet, Text } from 'react-native';
import { HeaderBar } from '@/components/HeaderBar';
import { Button, Card, Field, Screen, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useLocale } from '@/contexts/LocaleContext';
import { colors, spacing } from '@/lib/theme';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Autentificare | Auto Alerts',
    description: 'Intră în contul Auto Alerts pentru garaj și alerte.',
    path: '/login',
    index: false,
  });
}

export default function LoginScreen() {
  const { t } = useLocale();
  const { signIn, signInGoogle } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  return (
    <Screen>
      <HeaderBar />
      <Title>{t('common.login')}</Title>
      <Card>
        <Field label={t('auth.email')} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Field label={t('auth.password')} secureTextEntry value={password} onChangeText={setPassword} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button
          label={t('common.login')}
          onPress={() =>
            void signIn(email, password)
              .then(() => router.replace('/'))
              .catch(() => setError(t('auth.invalid')))
          }
        />
        <Button
          label={t('auth.google')}
          tone="ghost"
          onPress={() =>
            void signInGoogle()
              .then(() => router.replace('/'))
              .catch(() => setError(t('common.error')))
          }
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
