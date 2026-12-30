import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Chip, Field } from '@/components/ui';
import { useLocale } from '@/contexts/LocaleContext';
import type { AdminUserFilters } from '@/lib/admin-filters';
import { colors, radii, spacing } from '@/lib/theme';
import type { Profile } from '@/lib/types';

type Props = {
  users: Profile[];
  visible: Profile[];
  selected: string[];
  filters: AdminUserFilters;
  selectable?: boolean;
  showPickedFilter?: boolean;
  onFiltersChange: (next: AdminUserFilters) => void;
  onToggle?: (userId: string) => void;
  onSelectVisible?: () => void;
  onClear?: () => void;
  onDelete?: (userId: string) => void;
};

function initials(user: Profile) {
  const source = user.displayName.trim() || user.email;
  return source.slice(0, 1).toUpperCase();
}

export function AdminUserPicker({
  users,
  visible,
  selected,
  filters,
  selectable = false,
  showPickedFilter = false,
  onFiltersChange,
  onToggle,
  onSelectVisible,
  onClear,
  onDelete,
}: Props) {
  const { t } = useLocale();
  const eligibleVisible = visible.filter((user) => user.marketingOptIn).length;

  return (
    <View style={styles.wrap}>
      <Field
        label={t('admin.search')}
        value={filters.query}
        onChangeText={(query) => onFiltersChange({ ...filters, query })}
        placeholder={t('admin.searchHint')}
        autoCapitalize="none"
      />

      <View style={styles.chips}>
        <Chip label={t('admin.filterAll')} active={filters.role === 'all'} onPress={() => onFiltersChange({ ...filters, role: 'all' })} />
        <Chip label={t('admin.filterAdmins')} active={filters.role === 'admin'} onPress={() => onFiltersChange({ ...filters, role: 'admin' })} />
        <Chip label={t('admin.filterUsers')} active={filters.role === 'user'} onPress={() => onFiltersChange({ ...filters, role: 'user' })} />
      </View>
      <View style={styles.chips}>
        <Chip label={t('admin.filterAll')} active={filters.locale === 'all'} onPress={() => onFiltersChange({ ...filters, locale: 'all' })} />
        <Chip label="RO" active={filters.locale === 'ro'} onPress={() => onFiltersChange({ ...filters, locale: 'ro' })} />
        <Chip label="EN" active={filters.locale === 'en'} onPress={() => onFiltersChange({ ...filters, locale: 'en' })} />
      </View>
      <View style={styles.chips}>
        <Chip
          label={t('admin.filterAll')}
          active={filters.marketing === 'all'}
          onPress={() => onFiltersChange({ ...filters, marketing: 'all' })}
        />
        <Chip
          label={t('admin.filterOptIn')}
          active={filters.marketing === 'yes'}
          onPress={() => onFiltersChange({ ...filters, marketing: 'yes' })}
        />
        <Chip
          label={t('admin.filterOptOut')}
          active={filters.marketing === 'no'}
          onPress={() => onFiltersChange({ ...filters, marketing: 'no' })}
        />
      </View>
      {showPickedFilter ? (
        <View style={styles.chips}>
          <Chip label={t('admin.filterAll')} active={filters.picked === 'all'} onPress={() => onFiltersChange({ ...filters, picked: 'all' })} />
          <Chip
            label={t('admin.filterSelected')}
            active={filters.picked === 'selected'}
            onPress={() => onFiltersChange({ ...filters, picked: 'selected' })}
          />
          <Chip
            label={t('admin.filterUnselected')}
            active={filters.picked === 'unselected'}
            onPress={() => onFiltersChange({ ...filters, picked: 'unselected' })}
          />
        </View>
      ) : null}

      <Text style={styles.meta}>
        {t('admin.visibleCount', { visible: String(visible.length), total: String(users.length) })}
        {selectable ? ` · ${t('admin.eligibleCount', { count: String(eligibleVisible) })}` : ''}
      </Text>

      {selectable ? (
        <View style={styles.actions}>
          <Button label={t('admin.selectVisible')} tone="ghost" onPress={() => onSelectVisible?.()} />
          <Button label={t('admin.clearSelection')} tone="ghost" onPress={() => onClear?.()} />
        </View>
      ) : null}

      {visible.length === 0 ? <Text style={styles.empty}>{t('admin.noUsers')}</Text> : null}

      {visible.map((user) => {
        const picked = selected.includes(user.id);
        const canPick = selectable;
        return (
          <View
            key={user.id}
            style={[styles.row, picked && styles.rowPicked, selectable && !canPick && styles.rowDisabled]}
          >
            <Pressable
              accessibilityRole={selectable ? 'checkbox' : 'button'}
              accessibilityState={selectable ? { checked: picked, disabled: !canPick } : undefined}
              accessibilityLabel={`${user.displayName} ${user.email}`}
              disabled={!canPick}
              onPress={() => onToggle?.(user.id)}
              style={styles.rowMain}
            >
              {selectable ? <View style={[styles.box, picked && styles.boxOn, !canPick && styles.boxOff]} /> : null}
              <View style={styles.avatar}>
                <Text style={styles.avatarLabel}>{initials(user)}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>{user.displayName}</Text>
                <Text style={styles.email}>{user.email}</Text>
                <View style={styles.badges}>
                  <Text style={styles.badge}>{user.roles.includes('admin') ? t('admin.roleAdmin') : t('admin.roleUser')}</Text>
                  <Text style={styles.badge}>{user.locale.toUpperCase()}</Text>
                  <Text style={[styles.badge, user.marketingOptIn ? styles.badgeOn : styles.badgeOff]}>
                    {user.marketingOptIn ? t('admin.optIn') : t('admin.optOut')}
                  </Text>
                </View>
              </View>
            </Pressable>
            {onDelete ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('admin.deleteUser')}
                onPress={() => onDelete(user.id)}
                style={styles.delete}
              >
                <Text style={styles.deleteLabel}>{t('admin.deleteUser')}</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  meta: { color: colors.inkMuted, fontWeight: '600' },
  actions: { gap: spacing.sm },
  empty: { color: colors.inkMuted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bg,
  },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rowPicked: { borderColor: colors.brand, backgroundColor: colors.brandSoft },
  rowDisabled: { opacity: 0.72 },
  box: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.brand,
  },
  boxOn: { backgroundColor: colors.brand },
  boxOff: { borderColor: colors.line },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLabel: { color: colors.white, fontWeight: '800' },
  info: { flex: 1, gap: 2 },
  name: { color: colors.ink, fontWeight: '800' },
  email: { color: colors.inkMuted, fontSize: 13 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  badge: {
    color: colors.inkMuted,
    backgroundColor: colors.white,
    borderRadius: radii.pill,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 3,
    fontSize: 11,
    fontWeight: '700',
  },
  badgeOn: { color: colors.success, backgroundColor: colors.successSoft },
  badgeOff: { color: colors.warning, backgroundColor: colors.warningSoft },
  delete: { paddingVertical: 6, paddingHorizontal: 4 },
  deleteLabel: { color: colors.danger, fontWeight: '700', fontSize: 12 },
});
