import { useFocusEffect } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { pageMetadata } from '@/lib/seo';

import { AdminUserPicker } from '@/components/AdminUserPicker';
import { HeaderBar } from '@/components/HeaderBar';
import { LoadingBlock } from '@/components/LoadingBlock';
import { Button, Card, Chip, Field, Heading, Screen, Subtitle, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useFeedback } from '@/contexts/FeedbackContext';
import { useLocale } from '@/contexts/LocaleContext';
import { api } from '@/lib/api';
import { emptyAdminFilters, filterAdminUsers, type AdminUserFilters } from '@/lib/admin-filters';
import { colors, radii, spacing } from '@/lib/theme';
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
  const { confirm, notify, run } = useFeedback();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<Profile[]>([]);
  const [drafts, setDrafts] = useState<MailDraft[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [draftId, setDraftId] = useState<string>('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'users' | 'mail'>('users');
  const [userFilters, setUserFilters] = useState<AdminUserFilters>(emptyAdminFilters);
  const [recipientFilters, setRecipientFilters] = useState<AdminUserFilters>(emptyAdminFilters);
  const [booting, setBooting] = useState(true);
  const [busy, setBusy] = useState<'save' | 'send' | 'delete' | null>(null);

  const load = useCallback(async () => {
    if (!can('admin.panel')) {
      setBooting(false);
      return;
    }
    setError('');
    try {
      const [nextStats, nextUsers, nextDrafts] = await Promise.all([
        api.adminStats(),
        api.adminUsers(),
        api.listDrafts(),
      ]);
      setStats(nextStats);
      setUsers(nextUsers);
      setDrafts(nextDrafts);
      setDraftId((current) => {
        const nextId = current || nextDrafts[0]?.id || '';
        const active = nextDrafts.find((item) => item.id === nextId) ?? nextDrafts[0];
        if (active) {
          setSubject((value) => value || (locale === 'en' ? active.subjectEn : active.subjectRo));
          setBody((value) => value || (locale === 'en' ? active.bodyEn : active.bodyRo));
        }
        return nextId;
      });
      setSelected((current) => current.filter((id) => nextUsers.some((user) => user.id === id)));
    } catch {
      setError(t('common.error'));
      notify(t('common.error'), 'error');
    } finally {
      setBooting(false);
    }
  }, [can, locale, notify, t]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const visibleUsers = useMemo(
    () => filterAdminUsers(users, selected, userFilters),
    [users, selected, userFilters],
  );
  const visibleRecipients = useMemo(
    () => filterAdminUsers(users, selected, recipientFilters),
    [users, selected, recipientFilters],
  );
  const selectedUsers = users.filter((user) => selected.includes(user.id));
  const eligibleSelected = selectedUsers.filter((user) => user.marketingOptIn);

  function toggle(userId: string) {
    setSelected((current) => (current.includes(userId) ? current.filter((id) => id !== userId) : [...current, userId]));
  }

  function selectVisible(list: Profile[]) {
    const ids = list.map((user) => user.id);
    setSelected((current) => [...new Set([...current, ...ids])]);
  }

  async function saveDraft() {
    setBusy('save');
    await run(
      t('common.saving'),
      async () => {
        await api.saveDraft({
          id: draftId || undefined,
          subjectRo: locale === 'ro' ? subject : drafts.find((item) => item.id === draftId)?.subjectRo || subject,
          subjectEn: locale === 'en' ? subject : drafts.find((item) => item.id === draftId)?.subjectEn || subject,
          bodyRo: locale === 'ro' ? body : drafts.find((item) => item.id === draftId)?.bodyRo || body,
          bodyEn: locale === 'en' ? body : drafts.find((item) => item.id === draftId)?.bodyEn || body,
        });
        notify(t('feedback.draftSaved'));
        await load();
      },
      t('common.error'),
    );
    setBusy(null);
  }

  async function deleteUser(userId: string) {
    const accepted = await confirm({
      title: t('feedback.confirmDeleteUserTitle'),
      message: t('feedback.confirmDeleteUser'),
      confirmLabel: t('common.delete'),
      cancelLabel: t('common.cancel'),
      danger: true,
    });
    if (!accepted) return;
    setBusy('delete');
    await run(
      t('common.deleting'),
      async () => {
        await api.adminDeleteUser(userId);
        notify(t('feedback.userDeleted'));
        await load();
      },
      t('admin.deleteFailed'),
    );
    setBusy(null);
  }

  async function sendMail() {
    setError('');
    if (!draftId) {
      notify(t('admin.needDraft'), 'error');
      return;
    }
    if (eligibleSelected.length === 0) {
      notify(t('admin.needRecipients'), 'error');
      return;
    }
    const accepted = await confirm({
      title: t('feedback.confirmSendTitle'),
      message: t('feedback.confirmSend', { count: String(eligibleSelected.length) }),
      confirmLabel: t('feedback.confirmSendAction'),
      cancelLabel: t('common.cancel'),
    });
    if (!accepted) return;
    setBusy('send');
    await run(
      t('common.sending'),
      async () => {
        const count = await api.sendMarketing(
          draftId,
          eligibleSelected.map((user) => user.id),
        );
        notify(t('admin.sentCount', { count: String(count) }));
        await load();
      },
      t('admin.sendFailed'),
    );
    setBusy(null);
  }

  if (!can('admin.panel')) {
    return (
      <Screen>
        <HeaderBar />
        <Title>{t('admin.title')}</Title>
        <Subtitle>{t('admin.forbidden')}</Subtitle>
      </Screen>
    );
  }

  const metrics = stats
    ? [
        [t('admin.users'), stats.users],
        [t('admin.vehicles'), stats.vehicles],
        [t('admin.documents'), stats.activeDocuments],
        [t('admin.handoffsRca'), stats.handoffsRca],
        [t('admin.handoffsRovinieta'), stats.handoffsRovinieta],
        [t('admin.emailsSent'), stats.emailsSent],
        [t('admin.emailsFailed'), stats.emailsFailed],
      ]
    : [];

  return (
    <Screen>
      <HeaderBar />
      <Title>{t('admin.title')}</Title>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {booting && !stats ? <LoadingBlock label={t('common.loading')} /> : null}

      {metrics.length ? (
        <View style={styles.metrics}>
          {metrics.map(([label, value]) => (
            <View key={String(label)} style={styles.metric}>
              <Text style={styles.metricValue}>{value}</Text>
              <Text style={styles.metricLabel}>{label}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.tabs}>
        <Chip label={t('admin.userList')} active={tab === 'users'} onPress={() => setTab('users')} />
        <Chip label={t('admin.marketing')} active={tab === 'mail'} onPress={() => setTab('mail')} />
      </View>

      {tab === 'users' ? (
        <Card>
          <Heading>{t('admin.userList')}</Heading>
          <Subtitle>{t('admin.userListHint')}</Subtitle>
          <AdminUserPicker
            users={users}
            visible={visibleUsers}
            selected={selected}
            filters={userFilters}
            selectable
            showPickedFilter
            onFiltersChange={setUserFilters}
            onToggle={toggle}
            onSelectVisible={() => selectVisible(visibleUsers)}
            onClear={() => setSelected([])}
            onDelete={
              can('admin.users.delete')
                ? (userId) => {
                    void deleteUser(userId);
                  }
                : undefined
            }
          />
        </Card>
      ) : (
        <Card>
          <Heading>{t('admin.marketing')}</Heading>
          <Subtitle>{t('admin.mailHint')}</Subtitle>
          <View style={styles.tabs}>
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
          </View>
          <Field label={t('admin.subject')} value={subject} onChangeText={setSubject} />
          <Field label={t('admin.body')} value={body} onChangeText={setBody} multiline />
          <Button
            label={t('common.save')}
            tone="ghost"
            loading={busy === 'save'}
            onPress={() => void saveDraft()}
          />

          <Heading>{t('admin.recipients')}</Heading>
          <Text style={styles.meta}>
            {t('admin.selectedCount', { count: String(selected.length) })} ·{' '}
            {t('admin.eligibleCount', { count: String(eligibleSelected.length) })}
          </Text>
          {selectedUsers.length ? (
            <View style={styles.tabs}>
              {selectedUsers.map((user) => (
                <Chip key={user.id} label={user.email} active onPress={() => toggle(user.id)} />
              ))}
            </View>
          ) : (
            <Subtitle>{t('admin.noneSelected')}</Subtitle>
          )}
          <AdminUserPicker
            users={users}
            visible={visibleRecipients}
            selected={selected}
            filters={recipientFilters}
            selectable
            showPickedFilter
            onFiltersChange={setRecipientFilters}
            onToggle={toggle}
            onSelectVisible={() => selectVisible(visibleRecipients)}
            onClear={() => setSelected([])}
          />
          <Button
            label={t('admin.send')}
            disabled={!draftId || eligibleSelected.length === 0}
            loading={busy === 'send'}
            onPress={() => void sendMail()}
          />
          {selected.length > eligibleSelected.length ? (
            <Subtitle>{t('admin.skippedNoConsent', { count: String(selected.length - eligibleSelected.length) })}</Subtitle>
          ) : null}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { color: colors.danger, fontWeight: '700' },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  metric: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: colors.bgElevated,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    gap: 4,
  },
  metricValue: { color: colors.ink, fontSize: 22, fontWeight: '800' },
  metricLabel: { color: colors.inkMuted, fontWeight: '600' },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  meta: { color: colors.inkMuted, fontWeight: '600' },
});
