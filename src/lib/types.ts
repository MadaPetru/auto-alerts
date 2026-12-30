import type { AppLocale } from '@/locales/types';
import type { Entitlement } from '@/lib/entitlements';

export type DocumentKind = 'rca' | 'rovinieta';
export type GroupKind = 'personal' | 'tagged' | 'fleet';

export type Profile = {
  id: string;
  email: string;
  displayName: string;
  locale: AppLocale;
  marketingOptIn: boolean;
  roles: string[];
  entitlements: Entitlement[];
};

export type Vehicle = {
  id: string;
  ownerId: string;
  plate: string;
  vin: string;
  registrationSerial: string;
  nickname: string;
  createdAt: string;
};

export type VehicleGroup = {
  id: string;
  ownerId: string;
  kind: GroupKind;
  name: string;
  tag: string;
  vehicleIds: string[];
};

export type VehicleDocument = {
  id: string;
  vehicleId: string;
  ownerId: string;
  kind: DocumentKind;
  expiresOn: string | null;
  insurer: string;
  policySeries: string;
  confirmedAt: string | null;
  source: 'manual' | 'upload';
  fileName?: string;
};

export type HistoryEvent = {
  id: string;
  ownerId: string;
  vehicleId: string;
  kind: DocumentKind;
  message: string;
  createdAt: string;
};

export type AlertItem = {
  id: string;
  vehicleId: string;
  plate: string;
  kind: DocumentKind;
  expiresOn: string;
  daysLeft: number;
  stage: string;
};

export type MailDraft = {
  id: string;
  subjectRo: string;
  subjectEn: string;
  bodyRo: string;
  bodyEn: string;
  campaignKey?: string;
};

export type AdminStats = {
  users: number;
  vehicles: number;
  activeDocuments: number;
  handoffsRca: number;
  handoffsRovinieta: number;
  emailsSent: number;
  emailsFailed: number;
};

export type CheckInput = {
  kind: DocumentKind;
  plate: string;
  vin: string;
  registrationSerial: string;
};

export type ConfirmInput = CheckInput & {
  expiresOn: string;
  insurer: string;
  policySeries: string;
  nickname?: string;
  fileName?: string;
};
