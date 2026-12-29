import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useLocale } from '@/contexts/LocaleContext';
import { colors, radii, spacing } from '@/lib/theme';

export function LanguageSwitch() {
  const { locale, setLocale, t } = useLocale();
  const { setProfileLocale } = useAuth();

  async function choose(next: 'ro' | 'en') {
    await setLocale(next);
    await setProfileLocale(next);
  }

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{t('language.label')}</Text>
      <View style={styles.pills}>
        {(['ro', 'en'] as const).map((code) => (
          <Pressable
            key={code}
            onPress={() => void choose(code)}
            accessibilityRole="button"
            accessibilityLabel={t(`language.${code}`)}
            style={[styles.pill, locale === code && styles.pillActive]}
          >
            <Text style={[styles.pillText, locale === code && styles.pillTextActive]}>{t(`language.${code}`)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  label: { color: colors.inkMuted, fontWeight: '600' },
  pills: { flexDirection: 'row', gap: 8 },
  pill: {
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: colors.white,
  },
  pillActive: { backgroundColor: colors.brand, borderColor: colors.brand },
  pillText: { color: colors.ink, fontWeight: '700', fontSize: 12 },
  pillTextActive: { color: colors.white },
});
