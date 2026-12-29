import { Link, useRouter } from 'expo-router';
import { Alert, Platform, Text } from 'react-native';
import { HeaderBar } from '@/components/HeaderBar';
import { LanguageSwitch } from '@/components/LanguageSwitch';
import { Button, Card, Screen, Subtitle, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useLocale } from '@/contexts/LocaleContext';
import { colors } from '@/lib/theme';

export default function AccountScreen() {
  const { t } = useLocale();
  const { profile, signOut, deleteAccount, isDemo } = useAuth();
  const router = useRouter();

  return (
    <Screen>
      <HeaderBar />
      <Title>{t('account.title')}</Title>
      {isDemo ? <Text style={{ color: colors.inkMuted }}>{t('common.demoBanner')}</Text> : null}
      <Card>
        {profile ? (
          <>
            <Subtitle>{profile.displayName}</Subtitle>
            <Text>{profile.email}</Text>
          </>
        ) : (
          <Subtitle>{t('account.guest')}</Subtitle>
        )}
        <LanguageSwitch />
      </Card>
      {profile ? (
        <>
          <Button label={t('common.logout')} tone="ghost" onPress={() => void signOut()} />
          <Button
            label={t('account.deleteAccount')}
            tone="danger"
            onPress={() => {
              if (Platform.OS === 'web') {
                if (typeof window !== 'undefined' && window.confirm(t('account.deleteConfirm'))) {
                  void deleteAccount();
                }
                return;
              }
              Alert.alert(t('account.deleteAccount'), t('account.deleteConfirm'), [
                { text: t('common.cancel'), style: 'cancel' },
                {
                  text: t('common.delete'),
                  style: 'destructive',
                  onPress: () => void deleteAccount(),
                },
              ]);
            }}
          />
        </>
      ) : (
        <>
          <Button label={t('common.login')} onPress={() => router.push('/login')} />
          <Button label={t('common.register')} tone="ghost" onPress={() => router.push('/register')} />
        </>
      )}
      <Card>
        <Title>{t('account.legal')}</Title>
        <Link href="/legal/privacy">{t('account.privacy')}</Link>
        <Link href="/legal/terms">{t('account.terms')}</Link>
        <Link href="/legal/cookies">{t('account.cookies')}</Link>
      </Card>
    </Screen>
  );
}
