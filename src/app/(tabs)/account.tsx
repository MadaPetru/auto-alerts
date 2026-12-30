import { Link, useRouter } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { pageMetadata } from '@/lib/seo';

import { HeaderBar } from '@/components/HeaderBar';
import { LanguageSwitch } from '@/components/LanguageSwitch';
import { Button, Card, Heading, Screen, Subtitle, Title } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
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
  const router = useRouter();
  const [exportStatus, setExportStatus] = useState('');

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
            accessibilityState={{ checked: profile.marketingOptIn }}
            onPress={() => void setMarketingOptIn(!profile.marketingOptIn)}
            style={styles.checkRow}
          >
            <View style={[styles.box, profile.marketingOptIn && styles.boxOn]} />
            <Text style={styles.checkLabel}>{t('account.marketing')}</Text>
          </Pressable>
          <Button
            label={t('account.exportData')}
            tone="ghost"
            onPress={() => {
              void exportAccountData()
                .then(() => setExportStatus(t('account.exported')))
                .catch(() => setExportStatus(t('common.error')));
            }}
          />
          {exportStatus ? <Text style={styles.status}>{exportStatus}</Text> : null}
        </Card>
      ) : null}
      {profile ? (
        <>
          <Button label={t('common.logout')} tone="ghost" onPress={() => void signOut()} />
          <Button
            label={t('account.deleteAccount')}
            tone="danger"
            onPress={() => {
              if (Platform.OS === 'web') {
                if (typeof window !== 'undefined' && window.confirm(t('account.deleteConfirm'))) {
                  void deleteAccount();
                }
                return;
              }
              Alert.alert(t('account.deleteAccount'), t('account.deleteConfirm'), [
                { text: t('common.cancel'), style: 'cancel' },
                {
                  text: t('common.delete'),
                  style: 'destructive',
                  onPress: () => void deleteAccount(),
                },
              ]);
            }}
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
  status: { color: colors.inkMuted },
});
