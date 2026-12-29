import { StyleSheet, Text, View } from 'react-native';
import { LanguageSwitch } from '@/components/LanguageSwitch';
import { useLocale } from '@/contexts/LocaleContext';
import { colors, spacing } from '@/lib/theme';

export function HeaderBar() {
  const { t } = useLocale();
  return (
    <View style={styles.wrap}>
      <View>
        <Text style={styles.brand}>{t('brand')}</Text>
        <Text style={styles.tag}>{t('tagline')}</Text>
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
  brand: { fontSize: 22, fontWeight: '800', color: colors.brand },
  tag: { color: colors.inkMuted, marginTop: 2 },
});
