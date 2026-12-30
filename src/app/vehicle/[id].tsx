import { useLocalSearchParams, useRouter } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useEffect, useState } from 'react';
import { pageMetadata } from '@/lib/seo';

import { HeaderBar } from '@/components/HeaderBar';
import { Button, Card, Field, Heading, Screen, Subtitle, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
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
  const router = useRouter();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [docs, setDocs] = useState<VehicleDocument[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [rcaDate, setRcaDate] = useState('');
  const [vigDate, setVigDate] = useState('');

  useEffect(() => {
    if (!profile) return;
    void api.listGarage().then((garage) => {
      const current = garage.vehicles.find((item) => item.id === id) ?? null;
      setVehicle(current);
      const nextDocs = garage.documents.filter((item) => item.vehicleId === id);
      setDocs(nextDocs);
      setRcaDate(nextDocs.find((item) => item.kind === 'rca')?.expiresOn ?? '');
      setVigDate(nextDocs.find((item) => item.kind === 'rovinieta')?.expiresOn ?? '');
      setHistory(
        garage.history.filter((item) => item.vehicleId === id).map((item) => `${item.createdAt.slice(0, 10)} · ${item.message}`),
      );
    });
  }, [id, profile]);

  async function save(kind: 'rca' | 'rovinieta', expiresOn: string) {
    if (!vehicle || !parseIsoDate(expiresOn)) return;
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
    router.back();
  }

  if (!ready || (profile && !vehicle)) {
    return (
      <Screen>
        <HeaderBar />
        <Subtitle>{t('common.loading')}</Subtitle>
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
        <Subtitle>{t('common.loading')}</Subtitle>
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
        <Button label={t('common.save')} onPress={() => void save('rca', rcaDate)} />
      </Card>
      <Card>
        <Field label={`${t('status.rovinieta')} · ${t('check.expiresOn')}`} value={vigDate} onChangeText={setVigDate} />
        <Button label={t('common.save')} onPress={() => void save('rovinieta', vigDate)} />
      </Card>
      <Card>
        <Heading>{t('garage.history')}</Heading>
        {history.length === 0 ? <Subtitle>{t('garage.noHistory')}</Subtitle> : history.map((line) => <Subtitle key={line}>{line}</Subtitle>)}
      </Card>
    </Screen>
  );
}
