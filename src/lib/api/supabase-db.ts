import { entitlementsForRoles } from '@/lib/entitlements';
import { daysUntil } from '@/lib/dates';
import { getSupabase } from '@/lib/supabase';
import type { AppLocale } from '@/locales/types';
import type {
  AdminStats,
  AlertItem,
  ConfirmInput,
  DocumentKind,
  MailDraft,
  Profile,
  Vehicle,
  VehicleDocument,
  VehicleGroup,
} from '@/lib/types';

function client() {
  const supabase = getSupabase();
  if (!supabase) throw new Error('NO_SUPABASE');
  return supabase;
}

async function profileFromUser(userId: string, email: string): Promise<Profile> {
  const supabase = client();
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  const roles = (data?.roles as string[] | undefined) ?? ['user'];
  return {
    id: userId,
    email: data?.email || email,
    displayName: data?.display_name || email.split('@')[0],
    locale: data?.locale === 'en' ? 'en' : 'ro',
    marketingOptIn: Boolean(data?.marketing_opt_in),
    roles,
    entitlements: entitlementsForRoles(roles),
  };
}

export const supabaseApi = {
  async getSession(): Promise<Profile | null> {
    const supabase = client();
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      const code = url.searchParams.get('code');
      const current = await supabase.auth.getSession();
      if (!current.data.session && code) {
        const exchanged = await supabase.auth.exchangeCodeForSession(code);
        if (exchanged.error) {
          const retry = await supabase.auth.getSession();
          if (!retry.data.session) throw exchanged.error;
        }
        url.searchParams.delete('code');
        url.searchParams.delete('state');
        window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      }
    }
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) return null;
    return profileFromUser(user.id, user.email ?? '');
  },

  async signIn(email: string, password: string) {
    const supabase = client();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) throw new Error('INVALID');
    return profileFromUser(data.user.id, data.user.email ?? email);
  },

  async signUp(email: string, password: string, displayName: string, locale: AppLocale, marketingOptIn = false) {
    const supabase = client();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName, locale, marketing_opt_in: marketingOptIn } },
    });
    if (error || !data.user) throw error ?? new Error('SIGNUP');
    await supabase.from('profiles').update({ marketing_opt_in: marketingOptIn }).eq('id', data.user.id);
    return profileFromUser(data.user.id, data.user.email ?? email);
  },

  async signOut() {
    await client().auth.signOut();
  },

  async updateLocale(locale: AppLocale) {
    const supabase = client();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    await supabase.from('profiles').update({ locale }).eq('id', data.user.id);
  },

  async updateMarketingOptIn(marketingOptIn: boolean) {
    const supabase = client();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const { error } = await supabase.from('profiles').update({ marketing_opt_in: marketingOptIn }).eq('id', data.user.id);
    if (error) throw error;
  },

  async deleteAccount() {
    const supabase = client();
    const { error } = await supabase.functions.invoke('delete-account');
    if (error) throw error;
    await supabase.auth.signOut();
  },

  async recordHandoff(kind: DocumentKind) {
    const supabase = client();
    const { data } = await supabase.auth.getUser();
    await supabase.from('handoff_events').insert({
      kind,
      user_id: data.user?.id ?? null,
    });
  },

  async listGarage() {
    const supabase = client();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) throw new Error('AUTH');
    const ownerId = auth.user.id;
    const [vehicles, groups, members, documents, history] = await Promise.all([
      supabase.from('vehicles').select('*').eq('owner_id', ownerId).order('created_at', { ascending: false }),
      supabase.from('vehicle_groups').select('*').eq('owner_id', ownerId),
      supabase.from('vehicle_group_members').select('*'),
      supabase.from('documents').select('*').eq('owner_id', ownerId),
      supabase.from('history_events').select('*').eq('owner_id', ownerId).order('created_at', { ascending: false }),
    ]);
    const groupRows = (groups.data ?? []).map((group) => ({
      id: group.id,
      ownerId: group.owner_id,
      kind: group.kind,
      name: group.name,
      tag: group.tag ?? '',
      vehicleIds: (members.data ?? [])
        .filter((member) => member.group_id === group.id)
        .map((member) => member.vehicle_id),
    })) as VehicleGroup[];

    return {
      vehicles: (vehicles.data ?? []).map(
        (row): Vehicle => ({
          id: row.id,
          ownerId: row.owner_id,
          plate: row.plate,
          vin: row.vin ?? '',
          registrationSerial: row.registration_serial ?? '',
          nickname: row.nickname ?? row.plate,
          createdAt: row.created_at,
        }),
      ),
      groups: groupRows,
      documents: (documents.data ?? []).map(
        (row): VehicleDocument => ({
          id: row.id,
          vehicleId: row.vehicle_id,
          ownerId: row.owner_id,
          kind: row.kind,
          expiresOn: row.expires_on,
          insurer: row.insurer ?? '',
          policySeries: row.policy_series ?? '',
          confirmedAt: row.confirmed_at,
          source: row.source ?? 'manual',
        }),
      ),
      history: (history.data ?? []).map((row) => ({
        id: row.id,
        ownerId: row.owner_id,
        vehicleId: row.vehicle_id,
        kind: row.kind,
        message: row.message,
        createdAt: row.created_at,
      })),
    };
  },

  async confirmDocument(input: ConfirmInput) {
    const supabase = client();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) throw new Error('AUTH');
    const ownerId = auth.user.id;

    const existingVehicle = await supabase
      .from('vehicles')
      .select('*')
      .eq('owner_id', ownerId)
      .eq('plate', input.plate)
      .maybeSingle();

    let vehicleId = existingVehicle.data?.id as string | undefined;
    if (!vehicleId) {
      const inserted = await supabase
        .from('vehicles')
        .insert({
          owner_id: ownerId,
          plate: input.plate,
          vin: input.vin,
          registration_serial: input.registrationSerial,
          nickname: input.nickname || input.plate,
        })
        .select('id')
        .single();
      if (inserted.error) throw inserted.error;
      vehicleId = inserted.data.id;
      const personal = await supabase
        .from('vehicle_groups')
        .select('id')
        .eq('owner_id', ownerId)
        .eq('kind', 'personal')
        .maybeSingle();
      let groupId = personal.data?.id as string | undefined;
      if (!groupId) {
        const created = await supabase
          .from('vehicle_groups')
          .insert({ owner_id: ownerId, kind: 'personal', name: 'Personale', tag: '' })
          .select('id')
          .single();
        groupId = created.data?.id;
      }
      if (groupId) {
        await supabase.from('vehicle_group_members').insert({ group_id: groupId, vehicle_id: vehicleId });
      }
    } else {
      await supabase
        .from('vehicles')
        .update({
          vin: input.vin,
          registration_serial: input.registrationSerial,
          nickname: input.nickname || existingVehicle.data?.nickname,
        })
        .eq('id', vehicleId);
    }

    await supabase.from('documents').upsert(
      {
        vehicle_id: vehicleId,
        owner_id: ownerId,
        kind: input.kind,
        expires_on: input.expiresOn,
        insurer: input.insurer,
        policy_series: input.policySeries,
        confirmed_at: new Date().toISOString(),
        source: input.fileName ? 'upload' : 'manual',
      },
      { onConflict: 'vehicle_id,kind' },
    );

    await supabase.from('history_events').insert({
      owner_id: ownerId,
      vehicle_id: vehicleId,
      kind: input.kind,
      message: `${input.kind} ${input.expiresOn}`,
    });

    return vehicleId!;
  },

  async createGroup(kind: VehicleGroup['kind'], name: string, tag: string) {
    const supabase = client();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) throw new Error('AUTH');
    const { error } = await supabase.from('vehicle_groups').insert({
      owner_id: auth.user.id,
      kind,
      name,
      tag,
    });
    if (error) throw error;
  },

  async assignVehicle(groupId: string, vehicleId: string) {
    const supabase = client();
    const garage = await this.listGarage();
    for (const group of garage.groups) {
      await supabase.from('vehicle_group_members').delete().eq('group_id', group.id).eq('vehicle_id', vehicleId);
    }
    await supabase.from('vehicle_group_members').insert({ group_id: groupId, vehicle_id: vehicleId });
  },

  async listAlerts(): Promise<AlertItem[]> {
    const garage = await this.listGarage();
    return garage.documents
      .filter((item) => item.expiresOn)
      .map((item) => {
        const vehicle = garage.vehicles.find((entry) => entry.id === item.vehicleId);
        const daysLeft = daysUntil(item.expiresOn!) ?? 0;
        return {
          id: item.id,
          vehicleId: item.vehicleId,
          plate: vehicle?.plate ?? '',
          kind: item.kind,
          expiresOn: item.expiresOn!,
          daysLeft,
          stage: daysLeft < 0 ? 'expired' : `d${daysLeft}`,
        };
      })
      .sort((a, b) => a.daysLeft - b.daysLeft);
  },

  async adminStats(): Promise<AdminStats> {
    const supabase = client();
    const { data, error } = await supabase.rpc('admin_stats');
    if (error) throw error;
    return data as AdminStats;
  },

  async adminUsers() {
    const supabase = client();
    const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []).map(
      (row): Profile => ({
        id: row.id,
        email: row.email,
        displayName: row.display_name,
        locale: row.locale === 'en' ? 'en' : 'ro',
        marketingOptIn: Boolean(row.marketing_opt_in),
        roles: row.roles ?? ['user'],
        entitlements: entitlementsForRoles(row.roles),
      }),
    );
  },

  async adminDeleteUser(userId: string) {
    const supabase = client();
    const { error } = await supabase.functions.invoke('admin-delete-user', { body: { userId } });
    if (error) throw error;
  },

  async listDrafts(): Promise<MailDraft[]> {
    const supabase = client();
    const { data, error } = await supabase.from('mail_drafts').select('*').order('created_at');
    if (error) throw error;
    return (data ?? []).map((row) => ({
      id: row.id,
      subjectRo: row.subject_ro,
      subjectEn: row.subject_en,
      bodyRo: row.body_ro,
      bodyEn: row.body_en,
      campaignKey: row.campaign_key ?? undefined,
    }));
  },

  async saveDraft(draft: Omit<MailDraft, 'id'> & { id?: string }) {
    const supabase = client();
    const payload = {
      subject_ro: draft.subjectRo,
      subject_en: draft.subjectEn,
      body_ro: draft.bodyRo,
      body_en: draft.bodyEn,
      campaign_key: draft.campaignKey ?? null,
    };
    if (draft.id) {
      const { error } = await supabase.from('mail_drafts').update(payload).eq('id', draft.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('mail_drafts').insert(payload);
      if (error) throw error;
    }
  },

  async sendMarketing(draftId: string, recipientIds: string[]) {
    const supabase = client();
    const { data, error } = await supabase.functions.invoke('marketing-send', {
      body: { draftId, recipientIds },
    });
    if (error) throw error;
    return (data?.sent as number) ?? recipientIds.length;
  },
};
