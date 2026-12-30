import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFeedback } from '@/contexts/FeedbackContext';
import { colors, radii, shadow, spacing } from '@/lib/theme';

export function FeedbackHost() {
  const { loading, loadingMessage, toasts, confirmState, dismissToast, resolveConfirm } = useFeedback();

  return (
    <>
      <View pointerEvents="box-none" style={styles.toastWrap}>
        {toasts.map((toast) => (
          <Pressable
            key={toast.id}
            onPress={() => dismissToast(toast.id)}
            accessibilityRole="alert"
            style={[
              styles.toast,
              toast.tone === 'error' && styles.toastError,
              toast.tone === 'info' && styles.toastInfo,
            ]}
          >
            <Text style={[styles.toastText, { color: colors.white }]}>{toast.message}</Text>
          </Pressable>
        ))}
      </View>

      <Modal visible={loading} transparent animationType="fade" onRequestClose={() => undefined}>
        <View style={styles.overlay} accessibilityRole="progressbar" accessibilityLabel={loadingMessage}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color={colors.brand} />
            <Text style={styles.loadingText}>{loadingMessage}</Text>
          </View>
        </View>
      </Modal>

      <Modal visible={Boolean(confirmState)} transparent animationType="fade" onRequestClose={() => resolveConfirm(false)}>
        <View style={styles.overlay}>
          <View style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>{confirmState?.title}</Text>
            <Text style={styles.confirmMessage}>{confirmState?.message}</Text>
            <View style={styles.confirmActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={confirmState?.cancelLabel}
                onPress={() => resolveConfirm(false)}
                style={[styles.confirmButton, styles.confirmCancel]}
              >
                <Text style={styles.confirmCancelLabel}>{confirmState?.cancelLabel}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={confirmState?.confirmLabel}
                onPress={() => resolveConfirm(true)}
                style={[styles.confirmButton, confirmState?.danger ? styles.confirmDanger : styles.confirmOk]}
              >
                <Text style={styles.confirmOkLabel}>{confirmState?.confirmLabel}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  toastWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 88,
    gap: 8,
    zIndex: 50,
    alignItems: 'center',
  },
  toast: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: colors.success,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    ...shadow.card,
  },
  toastError: { backgroundColor: colors.danger },
  toastInfo: { backgroundColor: colors.brand },
  toastText: { color: colors.white, fontWeight: '700', fontSize: 15, lineHeight: 21 },
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  loadingCard: {
    minWidth: 220,
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
    ...shadow.card,
  },
  loadingText: { color: colors.ink, fontWeight: '700', fontSize: 16, textAlign: 'center' },
  confirmCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.md,
    ...shadow.card,
  },
  confirmTitle: { color: colors.ink, fontWeight: '800', fontSize: 20 },
  confirmMessage: { color: colors.inkMuted, fontSize: 16, lineHeight: 23 },
  confirmActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  confirmButton: { flex: 1, borderRadius: radii.md, paddingVertical: 13, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
  confirmCancel: { backgroundColor: colors.brandSoft },
  confirmOk: { backgroundColor: colors.brand },
  confirmDanger: { backgroundColor: colors.danger },
  confirmCancelLabel: { color: colors.brand, fontWeight: '700' },
  confirmOkLabel: { color: colors.white, fontWeight: '700' },
});
