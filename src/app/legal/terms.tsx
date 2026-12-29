import { HeaderBar } from '@/components/HeaderBar';
import { Screen, Subtitle, Title } from '@/components/ui';
import { useLocale } from '@/contexts/LocaleContext';

export default function TermsScreen() {
  const { t } = useLocale();
  return (
    <Screen>
      <HeaderBar />
      <Title>{t('legal.termsTitle')}</Title>
      <Subtitle>{t('legal.termsBody')}</Subtitle>
    </Screen>
  );
}
