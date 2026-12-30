import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SiteFooter } from '@/components/SiteFooter';
import { colors, radii, shadow, spacing } from '@/lib/theme';

export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {children}
        <SiteFooter />
      </ScrollView>
    </SafeAreaView>
  );
}

export function Title({ children }: { children: React.ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Heading({ children }: { children: React.ReactNode }) {
  return <Text style={styles.heading}>{children}</Text>;
}

export function Subtitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.subtitle}>{children}</Text>;
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  label,
  onPress,
  tone = 'brand',
  disabled,
  loading,
}: {
  label: string;
  onPress: () => void;
  tone?: 'brand' | 'ghost' | 'danger' | 'accent';
  disabled?: boolean;
  loading?: boolean;
}) {
  const blocked = Boolean(disabled || loading);
  return (
    <Pressable
      onPress={onPress}
      disabled={blocked}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: blocked, busy: Boolean(loading) }}
      style={({ pressed }) => [
        styles.button,
        tone === 'ghost' && styles.buttonGhost,
        tone === 'danger' && styles.buttonDanger,
        tone === 'accent' && styles.buttonAccent,
        blocked && styles.buttonDisabled,
        pressed && styles.buttonPressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={tone === 'ghost' ? colors.brand : colors.white} />
      ) : (
        <Text
          style={[
            styles.buttonLabel,
            tone === 'ghost' && styles.buttonGhostLabel,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export function Field({
  label,
  hint,
  ...props
}: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.inkFaint}
        style={styles.input}
        accessibilityLabel={label}
        {...props}
      />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Badge({
  label,
  tone,
}: {
  label: string;
  tone: 'valid' | 'soon' | 'expired' | 'unknown';
}) {
  return (
    <View
      style={[
        styles.badge,
        tone === 'valid' && { backgroundColor: colors.successSoft },
        tone === 'soon' && { backgroundColor: colors.warningSoft },
        tone === 'expired' && { backgroundColor: colors.dangerSoft },
        tone === 'unknown' && { backgroundColor: colors.bgMuted },
      ]}
    >
      <Text
        style={[
          styles.badgeLabel,
          tone === 'valid' && { color: colors.success },
          tone === 'soon' && { color: colors.warning },
          tone === 'expired' && { color: colors.danger },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 128,
    gap: spacing.lg,
    width: '100%',
    maxWidth: 920,
    alignSelf: 'center',
  },
  title: { fontSize: 30, fontWeight: '800', color: colors.ink, letterSpacing: -0.6 },
  heading: { fontSize: 20, fontWeight: '800', color: colors.ink, letterSpacing: -0.3 },
  subtitle: { fontSize: 16, lineHeight: 24, color: colors.inkMuted },
  card: {
    backgroundColor: colors.bgElevated,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    gap: spacing.md,
    ...shadow.card,
  },
  button: {
    backgroundColor: colors.brand,
    borderRadius: radii.md,
    paddingVertical: 15,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  buttonAccent: { backgroundColor: colors.accent },
  buttonDanger: { backgroundColor: colors.danger },
  buttonGhost: { backgroundColor: colors.brandSoft, borderWidth: 0 },
  buttonDisabled: { opacity: 0.5 },
  buttonPressed: { opacity: 0.88 },
  buttonLabel: { color: colors.white, fontWeight: '700', fontSize: 16 },
  buttonGhostLabel: { color: colors.brand },
  field: { gap: 6 },
  fieldLabel: { color: colors.ink, fontWeight: '700', fontSize: 13 },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
    color: colors.ink,
    fontSize: 16,
  },
  hint: { color: colors.inkFaint, fontSize: 13 },
  badge: { alignSelf: 'flex-start', borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 5 },
  badgeLabel: { color: colors.ink, fontWeight: '700', fontSize: 12 },
  chip: {
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.white,
  },
  chipActive: { backgroundColor: colors.brand, borderColor: colors.brand },
  chipLabel: { color: colors.ink, fontWeight: '700' },
  chipLabelActive: { color: colors.white },
});
