import { useFocusEffect } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useCallback, useState } from 'react';
import { pageMetadata } from '@/lib/seo';

import { Text } from 'react-native';
import { HeaderBar } from '@/components/HeaderBar';
import { Button, Card, Chip, Field, Heading, Screen, Subtitle, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useLocale } from '@/contexts/LocaleContext';
import { api } from '@/lib/api';
import type { AdminStats, MailDraft, Profile } from '@/lib/types';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Admin | Auto Alerts',
    description: 'Panou de administrare Auto Alerts.',
    path: '/admin',
    index: false,
  });
}

export default function AdminScreen() {
  const { t, locale } = useLocale();
  const { can } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<Profile[]>([]);
  const [drafts, setDrafts] = useState<MailDraft[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [draftId, setDraftId] = useState<string>('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [status, setStatus] = useState('');

  const load = useCallback(async () => {
    if (!can('admin.panel')) return;
    const [nextStats, nextUsers, nextDrafts] = await Promise.all([
      api.adminStats(),
      api.adminUsers(),
      api.listDrafts(),
    ]);
    setStats(nextStats);
    setUsers(nextUsers);
    setDrafts(nextDrafts);
    if (!draftId && nextDrafts[0]) setDraftId(nextDrafts[0].id);
  }, [can, draftId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (!can('admin.panel')) {
    return (
      <Screen>
        <HeaderBar />
        <Title>{t('admin.title')}</Title>
        <Subtitle>{t('admin.forbidden')}</Subtitle>
      </Screen>
    );
  }

  return (
    <Screen>
      <HeaderBar />
      <Title>{t('admin.title')}</Title>
      {stats ? (
        <Card>
          <Text>{t('admin.users')}: {stats.users}</Text>
          <Text>{t('admin.vehicles')}: {stats.vehicles}</Text>
          <Text>{t('admin.documents')}: {stats.activeDocuments}</Text>
          <Text>{t('admin.handoffsRca')}: {stats.handoffsRca}</Text>
          <Text>{t('admin.handoffsRovinieta')}: {stats.handoffsRovinieta}</Text>
          <Text>{t('admin.emailsSent')}: {stats.emailsSent}</Text>
          <Text>{t('admin.emailsFailed')}: {stats.emailsFailed}</Text>
        </Card>
      ) : null}

      <Card>
        <Heading>{t('admin.userList')}</Heading>
        {users.map((user) => (
          <Card key={user.id}>
            <Text>{user.displayName} · {user.email}</Text>
            <Chip
              label={selected.includes(user.id) ? t('admin.recipients') : user.email}
              active={selected.includes(user.id)}
              onPress={() =>
                setSelected((current) =>
                  current.includes(user.id) ? current.filter((id) => id !== user.id) : [...current, user.id],
                )
              }
            />
            {can('admin.users.delete') ? (
              <Button
                label={t('admin.deleteUser')}
                tone="danger"
                onPress={() => void api.adminDeleteUser(user.id).then(load)}
              />
            ) : null}
          </Card>
        ))}
      </Card>

      <Card>
        <Heading>{t('admin.marketing')}</Heading>
        {drafts.map((draft) => (
          <Chip
            key={draft.id}
            label={locale === 'en' ? draft.subjectEn : draft.subjectRo}
            active={draftId === draft.id}
            onPress={() => {
              setDraftId(draft.id);
              setSubject(locale === 'en' ? draft.subjectEn : draft.subjectRo);
              setBody(locale === 'en' ? draft.bodyEn : draft.bodyRo);
            }}
          />
        ))}
        <Field label={t('admin.subject')} value={subject} onChangeText={setSubject} />
        <Field label={t('admin.body')} value={body} onChangeText={setBody} multiline />
        <Button
          label={t('common.save')}
          tone="ghost"
          onPress={() =>
            void api
              .saveDraft({
                id: draftId || undefined,
                subjectRo: locale === 'ro' ? subject : drafts.find((item) => item.id === draftId)?.subjectRo || subject,
                subjectEn: locale === 'en' ? subject : drafts.find((item) => item.id === draftId)?.subjectEn || subject,
                bodyRo: locale === 'ro' ? body : drafts.find((item) => item.id === draftId)?.bodyRo || body,
                bodyEn: locale === 'en' ? body : drafts.find((item) => item.id === draftId)?.bodyEn || body,
              })
              .then(load)
          }
        />
        <Button
          label={t('admin.send')}
          onPress={() =>
            void api.sendMarketing(draftId, selected).then((count) => setStatus(`${count}`)).then(load)
          }
        />
        {status ? <Text>{status}</Text> : null}
      </Card>
    </Screen>
  );
}
