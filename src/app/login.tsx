import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { HeaderBar } from '@/components/HeaderBar';
import { Button, Card, Field, Screen, Subtitle, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useLocale } from '@/contexts/LocaleContext';
import { IS_DEMO } from '@/lib/config';
import { colors } from '@/lib/theme';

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
      {IS_DEMO ? <Subtitle>{t('auth.demoHint')}</Subtitle> : null}
      <Card>
        <Field label={t('auth.email')} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Field label={t('auth.password')} secureTextEntry value={password} onChangeText={setPassword} />
        {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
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
              .catch(() => setError(IS_DEMO ? t('auth.googleDisabled') : t('common.error')))
          }
        />
      </Card>
      <Link href="/register">{t('auth.noAccount')}</Link>
    </Screen>
  );
}
