import { Link, useRouter } from 'expo-router';
import { Text } from 'react-native';
import { HeaderBar } from '@/components/HeaderBar';
import { Button, Card, Screen, Subtitle, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useLocale } from '@/contexts/LocaleContext';
import { colors } from '@/lib/theme';

export default function CheckHome() {
  const { t } = useLocale();
  const { profile, isDemo } = useAuth();
  const router = useRouter();

  return (
    <Screen>
      <HeaderBar />
      {isDemo ? <Text style={{ color: colors.inkMuted }}>{t('common.demoBanner')}</Text> : null}
      <Title>{t('home.title')}</Title>
      <Subtitle>{t('home.subtitle')}</Subtitle>
      <Card>
        <Title>{t('home.checkRca')}</Title>
        <Subtitle>{t('home.checkRcaHint')}</Subtitle>
        <Button label={t('home.checkRca')} onPress={() => router.push('/check/rca')} />
      </Card>
      <Card>
        <Title>{t('home.checkRovinieta')}</Title>
        <Subtitle>{t('home.checkRovinietaHint')}</Subtitle>
        <Button label={t('home.checkRovinieta')} tone="accent" onPress={() => router.push('/check/rovinieta')} />
      </Card>
      <Subtitle>{t('home.noAccount')}</Subtitle>
      {profile ? null : (
        <>
          <Button label={t('common.register')} onPress={() => router.push('/register')} />
          <Link href="/login">{t('home.haveAccount')}</Link>
        </>
      )}
    </Screen>
  );
}
