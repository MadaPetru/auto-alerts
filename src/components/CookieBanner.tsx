import AsyncStorage from '@react-native-async-storage/async-storage';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocale } from '@/contexts/LocaleContext';
import { colors, radii, shadow, spacing } from '@/lib/theme';

const STORAGE_KEY = 'autoalerts.cookie-notice';

export function CookieBanner() {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (mounted && value !== 'accepted') setVisible(true);
      })
      .catch(() => {
        if (mounted) setVisible(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (!visible) return null;

  return (
    <View style={styles.wrap} accessibilityRole="summary">
      <Text style={styles.text}>{t('cookies.banner')}</Text>
      <View style={styles.row}>
        <Link href="/legal/cookies" style={styles.link}>
          {t('account.cookies')}
        </Link>
        <Link href="/legal/privacy" style={styles.link}>
          {t('account.privacy')}
        </Link>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('cookies.accept')}
          onPress={() => {
            setVisible(false);
            void AsyncStorage.setItem(STORAGE_KEY, 'accepted');
          }}
          style={styles.button}
        >
          <Text style={styles.buttonLabel}>{t('cookies.accept')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: 78,
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    gap: spacing.sm,
    maxWidth: 920,
    alignSelf: 'center',
    width: 'auto',
    ...shadow.card,
  },
  text: { color: colors.ink, lineHeight: 21 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  link: { color: colors.brand, fontWeight: '700' },
  button: {
    marginLeft: 'auto',
    backgroundColor: colors.brand,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  buttonLabel: { color: colors.white, fontWeight: '700' },
});
