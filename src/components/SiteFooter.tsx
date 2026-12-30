import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useLocale } from '@/contexts/LocaleContext';
import { colors, spacing } from '@/lib/theme';

export function SiteFooter() {
  const { t } = useLocale();
  return (
    <View style={styles.wrap}>
      <Text style={styles.copy}>© {new Date().getFullYear()} Auto Alerts</Text>
      <View style={styles.links}>
        <Link href="/legal/privacy" style={styles.link}>
          {t('account.privacy')}
        </Link>
        <Link href="/legal/terms" style={styles.link}>
          {t('account.terms')}
        </Link>
        <Link href="/legal/cookies" style={styles.link}>
          {t('account.cookies')}
        </Link>
        <Link href="/legal/gdpr" style={styles.link}>
          {t('account.gdpr')}
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, paddingTop: spacing.sm },
  copy: { color: colors.inkFaint, fontSize: 13 },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  link: { color: colors.brand, fontWeight: '700' },
});
