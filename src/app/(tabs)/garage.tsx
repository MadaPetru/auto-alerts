import { useFocusEffect, useRouter } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useCallback, useState } from 'react';
import { pageMetadata } from '@/lib/seo';

import { Text, View } from 'react-native';
import { HeaderBar } from '@/components/HeaderBar';
import { Badge, Button, Card, Chip, Field, Heading, Screen, Subtitle, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useLocale } from '@/contexts/LocaleContext';
import { api } from '@/lib/api';
import { daysUntil, documentTone, formatDate } from '@/lib/dates';
import { colors } from '@/lib/theme';
import type { Vehicle, VehicleDocument, VehicleGroup } from '@/lib/types';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Garaj | Auto Alerts',
    description: 'Garajul Auto Alerts pentru mașini, grupuri și date confirmate.',
    path: '/garage',
    index: false,
  });
}

export default function GarageScreen() {
  const { t, locale } = useLocale();
  const { profile } = useAuth();
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [groups, setGroups] = useState<VehicleGroup[]>([]);
  const [documents, setDocuments] = useState<VehicleDocument[]>([]);
  const [filter, setFilter] = useState<'all' | 'personal' | 'tagged' | 'fleet'>('all');
  const [groupName, setGroupName] = useState('');
  const [groupTag, setGroupTag] = useState('');
  const [groupKind, setGroupKind] = useState<VehicleGroup['kind']>('tagged');

  const load = useCallback(async () => {
    if (!profile) return;
    const garage = await api.listGarage();
    setVehicles(garage.vehicles);
    setGroups(garage.groups);
    setDocuments(garage.documents);
  }, [profile]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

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

  const visible = vehicles.filter((vehicle) => {
    if (filter === 'all') return true;
    return groups.some((group) => group.kind === filter && group.vehicleIds.includes(vehicle.id));
  });

  return (
    <Screen>
      <HeaderBar />
      <Title>{t('garage.title')}</Title>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Chip label={t('garage.filterAll')} active={filter === 'all'} onPress={() => setFilter('all')} />
        <Chip label={t('garage.personal')} active={filter === 'personal'} onPress={() => setFilter('personal')} />
        <Chip label={t('garage.tagged')} active={filter === 'tagged'} onPress={() => setFilter('tagged')} />
        <Chip label={t('garage.fleets')} active={filter === 'fleet'} onPress={() => setFilter('fleet')} />
      </View>

      {visible.length === 0 ? <Subtitle>{t('garage.empty')}</Subtitle> : null}

      {visible.map((vehicle) => {
        const docs = documents.filter((item) => item.vehicleId === vehicle.id);
        return (
          <Card key={vehicle.id}>
            <Heading>{vehicle.nickname || vehicle.plate}</Heading>
            <Subtitle>{vehicle.plate}</Subtitle>
            {(['rca', 'rovinieta'] as const).map((kind) => {
              const doc = docs.find((item) => item.kind === kind);
              const tone = documentTone(doc?.expiresOn);
              const days = doc?.expiresOn ? daysUntil(doc.expiresOn) : null;
              return (
                <View key={kind} style={{ gap: 4 }}>
                  <Badge
                    tone={tone}
                    label={`${t(`status.${kind}`)} · ${t(`garage.${tone}`)}${
                      days != null && days >= 0 ? ` · ${t('garage.daysLeft', { count: days })}` : ''
                    }`}
                  />
                  {doc?.expiresOn ? (
                    <Text style={{ color: colors.inkMuted }}>{formatDate(doc.expiresOn, locale)}</Text>
                  ) : null}
                </View>
              );
            })}
            <Button label={t('garage.confirmDates')} tone="ghost" onPress={() => router.push(`/vehicle/${vehicle.id}`)} />
            {groups.length > 0 ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {groups.map((group) => (
                  <Chip
                    key={group.id}
                    label={group.name}
                    active={group.vehicleIds.includes(vehicle.id)}
                    onPress={() => void api.assignVehicle(group.id, vehicle.id).then(load)}
                  />
                ))}
              </View>
            ) : null}
          </Card>
        );
      })}

      <Card>
        <Heading>{t('garage.newGroup')}</Heading>
        <Field label={t('garage.groupName')} value={groupName} onChangeText={setGroupName} />
        <Field label={t('garage.tag')} value={groupTag} onChangeText={setGroupTag} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label={t('garage.tagged')} active={groupKind === 'tagged'} onPress={() => setGroupKind('tagged')} />
          <Chip label={t('garage.fleets')} active={groupKind === 'fleet'} onPress={() => setGroupKind('fleet')} />
        </View>
        <Button
          label={t('common.save')}
          onPress={() => {
            if (!groupName.trim()) return;
            void api.createGroup(groupKind, groupName.trim(), groupTag.trim()).then(() => {
              setGroupName('');
              setGroupTag('');
              return load();
            });
          }}
        />
      </Card>
      <Button label={t('garage.add')} onPress={() => router.push('/')} />
    </Screen>
  );
}
