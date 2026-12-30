import type { Profile } from '@/lib/types';

export type AdminRoleFilter = 'all' | 'admin' | 'user';
export type AdminLocaleFilter = 'all' | 'ro' | 'en';
export type AdminMarketingFilter = 'all' | 'yes' | 'no';
export type AdminPickedFilter = 'all' | 'selected' | 'unselected';

export type AdminUserFilters = {
  query: string;
  role: AdminRoleFilter;
  locale: AdminLocaleFilter;
  marketing: AdminMarketingFilter;
  picked: AdminPickedFilter;
};

export function emptyAdminFilters(): AdminUserFilters {
  return {
    query: '',
    role: 'all',
    locale: 'all',
    marketing: 'all',
    picked: 'all',
  };
}

export function filterAdminUsers(users: Profile[], selected: string[], filters: AdminUserFilters) {
  const query = filters.query.trim().toLowerCase();
  return users.filter((user) => {
    if (query && !`${user.displayName} ${user.email}`.toLowerCase().includes(query)) return false;
    const isAdmin = user.roles.includes('admin');
    if (filters.role === 'admin' && !isAdmin) return false;
    if (filters.role === 'user' && isAdmin) return false;
    if (filters.locale !== 'all' && user.locale !== filters.locale) return false;
    if (filters.marketing === 'yes' && !user.marketingOptIn) return false;
    if (filters.marketing === 'no' && user.marketingOptIn) return false;
    const picked = selected.includes(user.id);
    if (filters.picked === 'selected' && !picked) return false;
    if (filters.picked === 'unselected' && picked) return false;
    return true;
  });
}
