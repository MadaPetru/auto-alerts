import AsyncStorage from '@react-native-async-storage/async-storage';
import { entitlementsForRoles } from '@/lib/entitlements';
import { daysUntil } from '@/lib/dates';
import { createId } from '@/lib/id';
import type { AppLocale } from '@/locales/types';
import type {
  AdminStats,
  AlertItem,
  ConfirmInput,
  DocumentKind,
  HistoryEvent,
  MailDraft,
  Profile,
  Vehicle,
  VehicleDocument,
  VehicleGroup,
} from '@/lib/types';

const STORAGE_KEY = 'autoalerts.demo.v1';

type DemoUser = Profile & { password: string };

type DemoState = {
  users: DemoUser[];
  sessionUserId: string | null;
  vehicles: Vehicle[];
  groups: VehicleGroup[];
  documents: VehicleDocument[];
  history: HistoryEvent[];
  handoffs: { id: string; kind: DocumentKind; createdAt: string }[];
  drafts: MailDraft[];
  emailsSent: number;
};

function seed(): DemoState {
  const user: DemoUser = {
    id: 'user-demo',
    email: 'demo@autoalerts.ro',
    password: 'demo1234',
    displayName: 'Demo',
    locale: 'ro',
    marketingOptIn: false,
    roles: ['user'],
    entitlements: entitlementsForRoles(['user']),
  };
  const admin: DemoUser = {
    id: 'user-admin',
    email: 'admin@autoalerts.ro',
    password: 'demo1234',
    displayName: 'Admin',
    locale: 'ro',
    marketingOptIn: false,
    roles: ['user', 'admin'],
    entitlements: entitlementsForRoles(['user', 'admin']),
  };
  return {
    users: [user, admin],
    sessionUserId: null,
    vehicles: [],
    groups: [],
    documents: [],
    history: [],
    handoffs: [],
    drafts: [
      {
        id: 'welcome',
        campaignKey: 'welcome',
        subjectRo: 'Bine ai venit la Auto Alerts',
        subjectEn: 'Welcome to Auto Alerts',
        bodyRo: 'Contul tău este gata. Adaugă o mașină și confirmă datele după verificarea oficială.',
        bodyEn: 'Your account is ready. Add a car and confirm the dates after the official check.',
      },
      {
        id: 'christmas',
        campaignKey: 'holiday_christmas',
        subjectRo: 'Sărbători liniștite de la Auto Alerts',
        subjectEn: 'Season greetings from Auto Alerts',
        bodyRo: 'Îți dorim sărbători liniștite. Verifică din timp RCA și rovinieta.',
        bodyEn: 'We wish you a quiet holiday season. Check RCA and the vignette in time.',
      },
      {
        id: 'new-year',
        campaignKey: 'holiday_new_year',
        subjectRo: 'La mulți ani de la Auto Alerts',
        subjectEn: 'Happy New Year from Auto Alerts',
        bodyRo: 'Un an nou cu alerte la timp pentru RCA și rovinietă.',
        bodyEn: 'A new year with timely RCA and vignette alerts.',
      },
    ],
    emailsSent: 0,
  };
}

async function load(): Promise<DemoState> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = seed();
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(raw) as DemoState;
}

async function save(state: DemoState) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function toProfile(user: DemoUser): Profile {
  const { password: _password, ...profile } = user;
  return { ...profile, marketingOptIn: Boolean(user.marketingOptIn), entitlements: entitlementsForRoles(user.roles) };
}

function requireUser(state: DemoState) {
  const user = state.users.find((item) => item.id === state.sessionUserId);
  if (!user) throw new Error('AUTH');
  return user;
}

export const demoApi = {
  async getSession(): Promise<Profile | null> {
    const state = await load();
    const user = state.users.find((item) => item.id === state.sessionUserId);
    return user ? toProfile(user) : null;
  },

  async signIn(email: string, password: string) {
    const state = await load();
    const user = state.users.find(
      (item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password,
    );
    if (!user) throw new Error('INVALID');
    state.sessionUserId = user.id;
    await save(state);
    return toProfile(user);
  },

  async signUp(email: string, password: string, displayName: string, locale: AppLocale, marketingOptIn = false) {
    const state = await load();
    if (state.users.some((item) => item.email.toLowerCase() === email.trim().toLowerCase())) {
      throw new Error('EXISTS');
    }
    const user: DemoUser = {
      id: createId(),
      email: email.trim().toLowerCase(),
      password,
      displayName: displayName.trim() || email.split('@')[0],
      locale,
      marketingOptIn,
      roles: ['user'],
      entitlements: entitlementsForRoles(['user']),
    };
    state.users.push(user);
    state.sessionUserId = user.id;
    state.emailsSent += 1;
    await save(state);
    return toProfile(user);
  },

  async signOut() {
    const state = await load();
    state.sessionUserId = null;
    await save(state);
  },

  async updateLocale(locale: AppLocale) {
    const state = await load();
    const user = state.users.find((item) => item.id === state.sessionUserId);
    if (!user) return;
    user.locale = locale;
    await save(state);
  },

  async updateMarketingOptIn(marketingOptIn: boolean) {
    const state = await load();
    const user = requireUser(state);
    user.marketingOptIn = marketingOptIn;
    await save(state);
  },

  async deleteAccount() {
    const state = await load();
    const user = requireUser(state);
    if (user.roles.includes('admin') && user.email === 'admin@autoalerts.ro') {
      throw new Error('PROTECTED');
    }
    state.users = state.users.filter((item) => item.id !== user.id);
    const vehicleIds = state.vehicles.filter((item) => item.ownerId === user.id).map((item) => item.id);
    state.vehicles = state.vehicles.filter((item) => item.ownerId !== user.id);
    state.groups = state.groups.filter((item) => item.ownerId !== user.id);
    state.documents = state.documents.filter((item) => item.ownerId !== user.id);
    state.history = state.history.filter((item) => !vehicleIds.includes(item.vehicleId));
    state.sessionUserId = null;
    await save(state);
  },

  async recordHandoff(kind: DocumentKind) {
    const state = await load();
    state.handoffs.push({ id: createId(), kind, createdAt: new Date().toISOString() });
    await save(state);
  },

  async listGarage() {
    const state = await load();
    const user = requireUser(state);
    return {
      vehicles: state.vehicles.filter((item) => item.ownerId === user.id),
      groups: state.groups.filter((item) => item.ownerId === user.id),
      documents: state.documents.filter((item) => item.ownerId === user.id),
      history: state.history.filter((item) => item.ownerId === user.id),
    };
  },

  async confirmDocument(input: ConfirmInput) {
    const state = await load();
    const user = requireUser(state);
    let vehicle = state.vehicles.find((item) => item.ownerId === user.id && item.plate === input.plate);
    if (!vehicle) {
      vehicle = {
        id: createId(),
        ownerId: user.id,
        plate: input.plate,
        vin: input.vin,
        registrationSerial: input.registrationSerial,
        nickname: input.nickname || input.plate,
        createdAt: new Date().toISOString(),
      };
      state.vehicles.push(vehicle);
      const personal = state.groups.find((item) => item.ownerId === user.id && item.kind === 'personal');
      if (personal) personal.vehicleIds.push(vehicle.id);
      else {
        state.groups.push({
          id: createId(),
          ownerId: user.id,
          kind: 'personal',
          name: user.locale === 'en' ? 'Personal' : 'Personale',
          tag: '',
          vehicleIds: [vehicle.id],
        });
      }
    } else {
      vehicle.vin = input.vin || vehicle.vin;
      vehicle.registrationSerial = input.registrationSerial || vehicle.registrationSerial;
      if (input.nickname) vehicle.nickname = input.nickname;
    }

    const existing = state.documents.find((item) => item.vehicleId === vehicle!.id && item.kind === input.kind);
    if (existing) {
      existing.expiresOn = input.expiresOn;
      existing.insurer = input.insurer;
      existing.policySeries = input.policySeries;
      existing.confirmedAt = new Date().toISOString();
      existing.source = input.fileName ? 'upload' : 'manual';
      existing.fileName = input.fileName;
    } else {
      state.documents.push({
        id: createId(),
        vehicleId: vehicle.id,
        ownerId: user.id,
        kind: input.kind,
        expiresOn: input.expiresOn,
        insurer: input.insurer,
        policySeries: input.policySeries,
        confirmedAt: new Date().toISOString(),
        source: input.fileName ? 'upload' : 'manual',
        fileName: input.fileName,
      });
    }

    state.history.unshift({
      id: createId(),
      ownerId: user.id,
      vehicleId: vehicle.id,
      kind: input.kind,
      message: `${input.kind} ${input.expiresOn}`,
      createdAt: new Date().toISOString(),
    });
    await save(state);
    return vehicle.id;
  },

  async createGroup(kind: VehicleGroup['kind'], name: string, tag: string) {
    const state = await load();
    const user = requireUser(state);
    state.groups.push({
      id: createId(),
      ownerId: user.id,
      kind,
      name,
      tag,
      vehicleIds: [],
    });
    await save(state);
  },

  async assignVehicle(groupId: string, vehicleId: string) {
    const state = await load();
    const user = requireUser(state);
    for (const group of state.groups.filter((item) => item.ownerId === user.id)) {
      group.vehicleIds = group.vehicleIds.filter((id) => id !== vehicleId);
    }
    const target = state.groups.find((item) => item.id === groupId && item.ownerId === user.id);
    if (target && !target.vehicleIds.includes(vehicleId)) target.vehicleIds.push(vehicleId);
    await save(state);
  },

  async listAlerts(): Promise<AlertItem[]> {
    const state = await load();
    const user = requireUser(state);
    return state.documents
      .filter((item) => item.ownerId === user.id && item.expiresOn)
      .map((item) => {
        const vehicle = state.vehicles.find((entry) => entry.id === item.vehicleId);
        const daysLeft = daysUntil(item.expiresOn!) ?? 0;
        return {
          id: item.id,
          vehicleId: item.vehicleId,
          plate: vehicle?.plate ?? '',
          kind: item.kind,
          expiresOn: item.expiresOn!,
          daysLeft,
          stage: daysLeft < 0 ? 'expired' : daysLeft === 0 ? 'd0' : `d${daysLeft}`,
        };
      })
      .sort((a, b) => a.daysLeft - b.daysLeft);
  },

  async adminStats(): Promise<AdminStats> {
    const state = await load();
    requireUser(state);
    return {
      users: state.users.length,
      vehicles: state.vehicles.length,
      activeDocuments: state.documents.filter((item) => (daysUntil(item.expiresOn || '') ?? -1) >= 0).length,
      handoffsRca: state.handoffs.filter((item) => item.kind === 'rca').length,
      handoffsRovinieta: state.handoffs.filter((item) => item.kind === 'rovinieta').length,
      emailsSent: state.emailsSent,
      emailsFailed: 0,
    };
  },

  async adminUsers() {
    const state = await load();
    requireUser(state);
    return state.users.map(toProfile);
  },

  async adminDeleteUser(userId: string) {
    const state = await load();
    const actor = requireUser(state);
    if (!actor.roles.includes('admin')) throw new Error('FORBIDDEN');
    const target = state.users.find((item) => item.id === userId);
    if (!target || target.email === 'admin@autoalerts.ro') throw new Error('PROTECTED');
    state.users = state.users.filter((item) => item.id !== userId);
    state.vehicles = state.vehicles.filter((item) => item.ownerId !== userId);
    state.groups = state.groups.filter((item) => item.ownerId !== userId);
    state.documents = state.documents.filter((item) => item.ownerId !== userId);
    await save(state);
  },

  async listDrafts() {
    const state = await load();
    requireUser(state);
    return state.drafts;
  },

  async saveDraft(draft: Omit<MailDraft, 'id'> & { id?: string }) {
    const state = await load();
    requireUser(state);
    if (draft.id) {
      state.drafts = state.drafts.map((item) => (item.id === draft.id ? { ...item, ...draft, id: draft.id } : item));
    } else {
      state.drafts.push({ ...draft, id: createId() });
    }
    await save(state);
  },

  async sendMarketing(_draftId: string, recipientIds: string[]) {
    const state = await load();
    requireUser(state);
    state.emailsSent += recipientIds.length;
    await save(state);
    return recipientIds.length;
  },
};
