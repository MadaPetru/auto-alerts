import { Image } from 'expo-image';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { LanguageSwitch } from '@/components/LanguageSwitch';
import { useLocale } from '@/contexts/LocaleContext';
import { colors, radii, spacing } from '@/lib/theme';

export function HeaderBar() {
  const { t } = useLocale();
  return (
    <View style={styles.wrap}>
      <View style={styles.brandRow}>
        <Image
          source={Platform.OS === 'web' ? { uri: '/header-icon.png' } : require('../../assets/images/icon.png')}
          style={styles.mark}
          accessibilityLabel="Auto Alerts"
          contentFit="cover"
          loading="eager"
          priority="high"
        />
        <View>
          <Text style={styles.brand}>{t('brand')}</Text>
          <Text style={styles.tag}>{t('tagline')}</Text>
        </View>
      </View>
      <LanguageSwitch />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mark: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
  },
  brand: { fontSize: 20, fontWeight: '800', color: colors.ink },
  tag: { color: colors.inkMuted, marginTop: 1, fontSize: 13 },
});
