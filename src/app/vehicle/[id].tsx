import { useLocalSearchParams, useRouter } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useEffect, useState } from 'react';
import { pageMetadata } from '@/lib/seo';

import { HeaderBar } from '@/components/HeaderBar';
import { LoadingBlock } from '@/components/LoadingBlock';
import { Button, Card, Field, Heading, Screen, Subtitle, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useFeedback } from '@/contexts/FeedbackContext';
import { useLocale } from '@/contexts/LocaleContext';
import { api } from '@/lib/api';
import { parseIsoDate } from '@/lib/dates';
import type { Vehicle, VehicleDocument } from '@/lib/types';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Vehicul | Auto Alerts',
    description: 'Detalii vehicul și date confirmate în Auto Alerts.',
    path: '/vehicle',
    index: false,
  });
}

export default function VehicleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useLocale();
  const { profile, ready } = useAuth();
  const { notify, run } = useFeedback();
  const router = useRouter();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [docs, setDocs] = useState<VehicleDocument[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [rcaDate, setRcaDate] = useState('');
  const [vigDate, setVigDate] = useState('');
  const [saving, setSaving] = useState<'rca' | 'rovinieta' | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!profile) return;
    void api
      .listGarage()
      .then((garage) => {
        const current = garage.vehicles.find((item) => item.id === id) ?? null;
        setVehicle(current);
        const nextDocs = garage.documents.filter((item) => item.vehicleId === id);
        setDocs(nextDocs);
        setRcaDate(nextDocs.find((item) => item.kind === 'rca')?.expiresOn ?? '');
        setVigDate(nextDocs.find((item) => item.kind === 'rovinieta')?.expiresOn ?? '');
        setHistory(
          garage.history.filter((item) => item.vehicleId === id).map((item) => `${item.createdAt.slice(0, 10)} · ${item.message}`),
        );
      })
      .catch(() => {
        setLoadError(true);
        notify(t('common.error'), 'error');
      });
  }, [id, notify, profile, t]);

  async function save(kind: 'rca' | 'rovinieta', expiresOn: string) {
    if (!vehicle || !parseIsoDate(expiresOn)) {
      notify(t('check.expiresOn'), 'error');
      return;
    }
    setSaving(kind);
    const ok = await run(
      t('common.saving'),
      async () => {
        await api.confirmDocument({
          kind,
          plate: vehicle.plate,
          vin: vehicle.vin,
          registrationSerial: vehicle.registrationSerial,
          expiresOn,
          insurer: docs.find((item) => item.kind === kind)?.insurer ?? '',
          policySeries: docs.find((item) => item.kind === kind)?.policySeries ?? '',
          nickname: vehicle.nickname,
        });
        return true;
      },
      t('common.error'),
    );
    setSaving(null);
    if (ok) {
      notify(t('feedback.saved'));
      router.back();
    }
  }

  if (!ready || (profile && !vehicle && !loadError)) {
    return (
      <Screen>
        <HeaderBar />
        <LoadingBlock label={t('common.loading')} />
      </Screen>
    );
  }

  if (!profile) {
    return (
      <Screen>
        <HeaderBar />
        <Title>{t('garage.title')}</Title>
        <Subtitle>{t('home.noAccount')}</Subtitle>
        <Button label={t('common.login')} onPress={() => router.push('/login')} />
      </Screen>
    );
  }

  if (!vehicle) {
    return (
      <Screen>
        <HeaderBar />
        {loadError ? <Subtitle>{t('common.error')}</Subtitle> : <LoadingBlock label={t('common.loading')} />}
      </Screen>
    );
  }

  return (
    <Screen>
      <HeaderBar />
      <Button label={t('common.back')} tone="ghost" onPress={() => router.back()} />
      <Title>{vehicle.nickname}</Title>
      <Subtitle>{vehicle.plate}</Subtitle>
      <Card>
        <Field label={`${t('status.rca')} · ${t('check.expiresOn')}`} value={rcaDate} onChangeText={setRcaDate} />
        <Button label={t('common.save')} loading={saving === 'rca'} disabled={saving !== null} onPress={() => void save('rca', rcaDate)} />
      </Card>
      <Card>
        <Field label={`${t('status.rovinieta')} · ${t('check.expiresOn')}`} value={vigDate} onChangeText={setVigDate} />
        <Button label={t('common.save')} loading={saving === 'rovinieta'} disabled={saving !== null} onPress={() => void save('rovinieta', vigDate)} />
      </Card>
      <Card>
        <Heading>{t('garage.history')}</Heading>
        {history.length === 0 ? <Subtitle>{t('garage.noHistory')}</Subtitle> : history.map((line) => <Subtitle key={line}>{line}</Subtitle>)}
      </Card>
    </Screen>
  );
}
