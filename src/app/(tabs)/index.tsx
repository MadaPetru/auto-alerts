import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { HeaderBar } from '@/components/HeaderBar';
import { Button, Card, Heading, Screen, Subtitle } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useLocale } from '@/contexts/LocaleContext';
import { pageMetadata } from '@/lib/seo';
import { colors, radii, shadow, spacing } from '@/lib/theme';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Auto Alerts | Alerte RCA și rovinietă',
    description:
      'Verifică RCA pe AIDA și rovinieta pe eToll. Confirmă data și primește alerte înainte de expirare.',
    path: '/',
  });
}

export default function CheckHome() {
  const { t } = useLocale();
  const { profile } = useAuth();
  const router = useRouter();

  return (
    <Screen>
      <HeaderBar />
      <View style={styles.hero}>
        <Text style={styles.kicker}>{t('tagline')}</Text>
        <Text style={styles.heroTitle}>{t('home.title')}</Text>
        <Text style={styles.heroBody}>{t('home.subtitle')}</Text>
      </View>

      <View style={styles.grid}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('home.checkRca')}
          onPress={() => router.push('/check/rca')}
          style={styles.action}
        >
          <View style={[styles.icon, { backgroundColor: colors.brandSoft }]}>
            <Ionicons name="shield-checkmark-outline" size={24} color={colors.brand} />
          </View>
          <Text style={styles.actionTitle}>{t('home.checkRca')}</Text>
          <Text style={styles.actionHint}>{t('home.checkRcaHint')}</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('home.checkRovinieta')}
          onPress={() => router.push('/check/rovinieta')}
          style={styles.action}
        >
          <View style={[styles.icon, { backgroundColor: colors.accentSoft }]}>
            <Ionicons name="car-sport-outline" size={24} color={colors.accent} />
          </View>
          <Text style={styles.actionTitle}>{t('home.checkRovinieta')}</Text>
          <Text style={styles.actionHint}>{t('home.checkRovinietaHint')}</Text>
        </Pressable>
      </View>

      <Subtitle>{t('home.noAccount')}</Subtitle>
      <Card>
        <Heading>{t('home.faqTitle')}</Heading>
        <Text style={styles.faqQ}>{t('home.faqOfficial')}</Text>
        <Text style={styles.faqA}>{t('home.faqOfficialBody')}</Text>
        <Text style={styles.faqQ}>{t('home.faqAlerts')}</Text>
        <Text style={styles.faqA}>{t('home.faqAlertsBody')}</Text>
        <Text style={styles.faqQ}>{t('home.faqAccount')}</Text>
        <Text style={styles.faqA}>{t('home.faqAccountBody')}</Text>
      </Card>
      {profile ? null : (
        <View style={styles.authRow}>
          <View style={{ flex: 1 }}>
            <Button label={t('common.register')} onPress={() => router.push('/register')} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label={t('common.login')} tone="ghost" onPress={() => router.push('/login')} />
          </View>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.brand,
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.sm,
    ...shadow.card,
  },
  kicker: {
    color: '#B9D7E1',
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    fontSize: 12,
  },
  heroTitle: { color: colors.white, fontSize: 30, fontWeight: '800', letterSpacing: -0.6, lineHeight: 36 },
  heroBody: { color: '#D5E7ED', fontSize: 16, lineHeight: 24 },
  grid: { gap: spacing.md },
  action: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    gap: spacing.sm,
    ...shadow.card,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: { fontSize: 20, fontWeight: '800', color: colors.ink },
  actionHint: { color: colors.inkMuted, lineHeight: 21 },
  authRow: { flexDirection: 'row', gap: spacing.sm },
  faqQ: { color: colors.ink, fontWeight: '800', fontSize: 16 },
  faqA: { color: colors.inkMuted, lineHeight: 22 },
});
