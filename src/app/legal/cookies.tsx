import { HeaderBar } from '@/components/HeaderBar';
import { Screen, Subtitle, Title } from '@/components/ui';
import { useLocale } from '@/contexts/LocaleContext';

export default function CookiesScreen() {
  const { t } = useLocale();
  return (
    <Screen>
      <HeaderBar />
      <Title>{t('legal.cookiesTitle')}</Title>
      <Subtitle>{t('legal.cookiesBody')}</Subtitle>
    </Screen>
  );
}
