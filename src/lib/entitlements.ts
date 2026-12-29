export const ENTITLEMENTS = [
  'app.access',
  'garage.read',
  'garage.write',
  'alerts.manage',
  'profile.edit',
  'account.delete',
  'admin.panel',
  'admin.users.read',
  'admin.users.delete',
  'admin.analytics',
  'admin.roles.read',
  'marketing.panel',
  'marketing.email',
] as const;

export type Entitlement = (typeof ENTITLEMENTS)[number];

export const ROLE_ENTITLEMENTS: Record<string, Entitlement[]> = {
  user: ['app.access', 'garage.read', 'garage.write', 'alerts.manage', 'profile.edit', 'account.delete'],
  admin: [...ENTITLEMENTS],
};

export function entitlementsForRoles(roles: string[] | null | undefined): Entitlement[] {
  const set = new Set<Entitlement>();
  for (const role of roles ?? ['user']) {
    for (const item of ROLE_ENTITLEMENTS[role] ?? []) set.add(item);
  }
  return [...set];
}

export function can(entitlements: readonly string[] | undefined, need: Entitlement) {
  return Boolean(entitlements?.includes(need));
}
