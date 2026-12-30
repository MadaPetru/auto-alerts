import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useLocale } from '@/contexts/LocaleContext';
import { colors, radii } from '@/lib/theme';

export function LanguageSwitch() {
  const { locale, setLocale, t } = useLocale();
  const { setProfileLocale } = useAuth();

  async function choose(next: 'ro' | 'en') {
    await setLocale(next);
    await setProfileLocale(next);
  }

  return (
    <View style={styles.pills}>
      {(['ro', 'en'] as const).map((code) => (
        <Pressable
          key={code}
          onPress={() => void choose(code)}
          accessibilityRole="button"
          accessibilityLabel={`${code.toUpperCase()} ${t(`language.${code}`)}`}
          style={[styles.pill, locale === code && styles.pillActive]}
        >
          <Text style={[styles.pillText, locale === code && styles.pillTextActive]}>
            {code.toUpperCase()}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pills: {
    flexDirection: 'row',
    backgroundColor: colors.bgMuted,
    borderRadius: radii.pill,
    padding: 3,
    gap: 2,
  },
  pill: {
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillActive: { backgroundColor: colors.white },
  pillText: { color: colors.inkMuted, fontWeight: '800', fontSize: 12 },
  pillTextActive: { color: colors.brand },
});
