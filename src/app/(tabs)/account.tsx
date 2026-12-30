import { Link, useRouter } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { pageMetadata } from '@/lib/seo';

import { HeaderBar } from '@/components/HeaderBar';
import { LanguageSwitch } from '@/components/LanguageSwitch';
import { Button, Card, Heading, Screen, Subtitle, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useFeedback } from '@/contexts/FeedbackContext';
import { useLocale } from '@/contexts/LocaleContext';
import { exportAccountData } from '@/lib/account-export';
import { colors, spacing } from '@/lib/theme';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Cont | Auto Alerts',
    description: 'Contul Auto Alerts, limba aplicației și paginile legale.',
    path: '/account',
    index: false,
  });
}

export default function AccountScreen() {
  const { t } = useLocale();
  const { profile, signOut, deleteAccount, setMarketingOptIn } = useAuth();
  const { confirm, notify, run } = useFeedback();
  const router = useRouter();
  const [busy, setBusy] = useState<'export' | 'logout' | 'delete' | 'marketing' | null>(null);

  async function toggleMarketing() {
    if (!profile) return;
    const next = !profile.marketingOptIn;
    setBusy('marketing');
    await run(
      t('common.saving'),
      async () => {
        await setMarketingOptIn(next);
        notify(next ? t('feedback.marketingOn') : t('feedback.marketingOff'));
      },
      t('common.error'),
    );
    setBusy(null);
  }

  async function exportData() {
    setBusy('export');
    await run(
      t('common.exporting'),
      async () => {
        await exportAccountData();
        notify(t('account.exported'));
      },
      t('common.error'),
    );
    setBusy(null);
  }

  async function leaveAccount() {
    setBusy('logout');
    await run(
      t('common.signingOut'),
      async () => {
        await signOut();
        notify(t('feedback.signedOut'));
      },
      t('common.error'),
    );
    setBusy(null);
  }

  async function removeAccount() {
    const accepted = await confirm({
      title: t('account.deleteAccount'),
      message: t('account.deleteConfirm'),
      confirmLabel: t('common.delete'),
      cancelLabel: t('common.cancel'),
      danger: true,
    });
    if (!accepted) return;
    setBusy('delete');
    await run(
      t('common.deleting'),
      async () => {
        await deleteAccount();
        notify(t('feedback.accountDeleted'));
      },
      t('common.error'),
    );
    setBusy(null);
  }

  return (
    <Screen>
      <HeaderBar />
      <Title>{t('account.title')}</Title>
      <Card>
        {profile ? (
          <>
            <Text style={styles.name}>{profile.displayName}</Text>
            <Text style={styles.email}>{profile.email}</Text>
          </>
        ) : (
          <Subtitle>{t('account.guest')}</Subtitle>
        )}
        <View style={styles.langRow}>
          <Text style={styles.langLabel}>{t('account.language')}</Text>
          <LanguageSwitch />
        </View>
      </Card>
      {profile ? (
        <Card>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: profile.marketingOptIn, busy: busy === 'marketing' }}
            disabled={busy !== null}
            onPress={() => void toggleMarketing()}
            style={styles.checkRow}
          >
            <View style={[styles.box, profile.marketingOptIn && styles.boxOn]} />
            <Text style={styles.checkLabel}>{t('account.marketing')}</Text>
          </Pressable>
          <Button
            label={t('account.exportData')}
            tone="ghost"
            loading={busy === 'export'}
            disabled={busy !== null}
            onPress={() => void exportData()}
          />
        </Card>
      ) : null}
      {profile ? (
        <>
          <Button
            label={t('common.logout')}
            tone="ghost"
            loading={busy === 'logout'}
            disabled={busy !== null}
            onPress={() => void leaveAccount()}
          />
          <Button
            label={t('account.deleteAccount')}
            tone="danger"
            loading={busy === 'delete'}
            disabled={busy !== null}
            onPress={() => void removeAccount()}
          />
        </>
      ) : (
        <>
          <Button label={t('common.login')} onPress={() => router.push('/login')} />
          <Button label={t('common.register')} tone="ghost" onPress={() => router.push('/register')} />
        </>
      )}
      <Card>
        <Heading>{t('account.legal')}</Heading>
        <Link href="/legal/privacy" style={styles.link}>{t('account.privacy')}</Link>
        <Link href="/legal/terms" style={styles.link}>{t('account.terms')}</Link>
        <Link href="/legal/cookies" style={styles.link}>{t('account.cookies')}</Link>
        <Link href="/legal/gdpr" style={styles.link}>{t('account.gdpr')}</Link>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: 20, fontWeight: '800', color: colors.ink },
  email: { color: colors.inkMuted },
  langRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm },
  langLabel: { color: colors.ink, fontWeight: '700' },
  link: { color: colors.brand, fontWeight: '700', paddingVertical: 4 },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  box: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.brand,
    marginTop: 2,
  },
  boxOn: { backgroundColor: colors.brand },
  checkLabel: { flex: 1, color: colors.ink, lineHeight: 21 },
});
