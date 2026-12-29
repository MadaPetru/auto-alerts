import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { HeaderBar } from '@/components/HeaderBar';
import { Badge, Button, Card, Screen, Subtitle, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useLocale } from '@/contexts/LocaleContext';
import { api } from '@/lib/api';
import { documentTone, formatDate } from '@/lib/dates';
import type { AlertItem } from '@/lib/types';

export default function AlertsScreen() {
  const { t, locale } = useLocale();
  const { profile } = useAuth();
  const router = useRouter();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (!profile) return;
      void api.listAlerts().then(setAlerts);
    }, [profile]),
  );

  if (!profile) {
    return (
      <Screen>
        <HeaderBar />
        <Title>{t('alerts.title')}</Title>
        <Subtitle>{t('home.noAccount')}</Subtitle>
        <Button label={t('common.login')} onPress={() => router.push('/login')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <HeaderBar />
      <Title>{t('alerts.title')}</Title>
      {alerts.length === 0 ? <Subtitle>{t('alerts.empty')}</Subtitle> : null}
      {alerts.map((alert) => (
        <Card key={alert.id}>
          <Title>
            {alert.plate} · {t(`status.${alert.kind}`)}
          </Title>
          <Badge tone={documentTone(alert.expiresOn)} label={t('alerts.validUntil', { date: formatDate(alert.expiresOn, locale) })} />
          {alert.daysLeft < 0 ? <Subtitle>{t('alerts.needsRecheck')}</Subtitle> : (
            <Subtitle>{t('garage.daysLeft', { count: alert.daysLeft })}</Subtitle>
          )}
          <Button label={t('garage.confirmDates')} tone="ghost" onPress={() => router.push(`/vehicle/${alert.vehicleId}`)} />
        </Card>
      ))}
    </Screen>
  );
}
