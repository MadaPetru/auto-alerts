import { HeaderBar } from '@/components/HeaderBar';
import { Screen, Subtitle, Title } from '@/components/ui';
import { useLocale } from '@/contexts/LocaleContext';

export default function PrivacyScreen() {
  const { t } = useLocale();
  return (
    <Screen>
      <HeaderBar />
      <Title>{t('legal.privacyTitle')}</Title>
      <Subtitle>{t('legal.privacyBody')}</Subtitle>
    </Screen>
  );
}
