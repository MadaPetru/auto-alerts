import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { HeaderBar } from '@/components/HeaderBar';
import { Button, Card, Field, Screen, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useLocale } from '@/contexts/LocaleContext';
import { colors } from '@/lib/theme';

export default function RegisterScreen() {
  const { t, locale } = useLocale();
  const { signUp, signInGoogle } = useAuth();
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  return (
    <Screen>
      <HeaderBar />
      <Title>{t('common.register')}</Title>
      <Card>
        <Field label={t('auth.displayName')} value={displayName} onChangeText={setDisplayName} />
        <Field label={t('auth.email')} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Field label={t('auth.password')} secureTextEntry value={password} onChangeText={setPassword} />
        {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
        <Button
          label={t('common.register')}
          onPress={() =>
            void signUp(email, password, displayName, locale)
              .then(() => router.replace('/'))
              .catch(() => setError(t('common.error')))
          }
        />
        <Button
          label={t('auth.google')}
          tone="ghost"
          onPress={() =>
            void signInGoogle()
              .then(() => router.replace('/'))
              .catch(() => setError(t('auth.googleDisabled')))
          }
        />
      </Card>
      <Link href="/login">{t('auth.hasAccount')}</Link>
    </Screen>
  );
}
