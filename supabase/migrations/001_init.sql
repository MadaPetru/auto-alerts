-- Auto Alerts MVP schema: RCA + vignette garage, entitlements, email.

create extension if not exists pgcrypto;

create table if not exists public.roles (
  id text primary key,
  label text not null,
  entitlements text[] not null default array[]::text[],
  system boolean not null default false
);

insert into public.roles (id, label, entitlements, system)
values
  (
    'user',
    'User',
    array['app.access','garage.read','garage.write','alerts.manage','profile.edit','account.delete']::text[],
    true
  ),
  (
    'admin',
    'Admin',
    array[
      'app.access','garage.read','garage.write','alerts.manage','profile.edit','account.delete',
      'admin.panel','admin.users.read','admin.users.delete','admin.analytics','admin.roles.read',
      'marketing.panel','marketing.email'
    ]::text[],
    true
  )
on conflict (id) do update set entitlements = excluded.entitlements;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  display_name text not null default '',
  locale text not null default 'ro' check (locale in ('ro', 'en')),
  roles text[] not null default array['user']::text[],
  deactivated_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  plate text not null,
  vin text not null default '',
  registration_serial text not null default '',
  nickname text not null default '',
  created_at timestamptz not null default now(),
  unique (owner_id, plate)
);

create table if not exists public.vehicle_groups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('personal', 'tagged', 'fleet')),
  name text not null,
  tag text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.vehicle_group_members (
  group_id uuid not null references public.vehicle_groups(id) on delete cascade,
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  primary key (group_id, vehicle_id)
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('rca', 'rovinieta')),
  expires_on date,
  insurer text not null default '',
  policy_series text not null default '',
  confirmed_at timestamptz,
  source text not null default 'manual' check (source in ('manual', 'upload')),
  created_at timestamptz not null default now(),
  unique (vehicle_id, kind)
);

create table if not exists public.history_events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  kind text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.handoff_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  kind text not null check (kind in ('rca', 'rovinieta')),
  created_at timestamptz not null default now()
);

create table if not exists public.notification_log (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  document_id uuid not null references public.documents(id) on delete cascade,
  stage text not null,
  expires_on date not null,
  sent_at timestamptz not null default now(),
  unique (document_id, stage, expires_on)
);

create table if not exists public.mail_drafts (
  id uuid primary key default gen_random_uuid(),
  campaign_key text,
  subject_ro text not null,
  subject_en text not null,
  body_ro text not null,
  body_en text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.email_sends (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  recipient text not null,
  status text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);

insert into public.mail_drafts (campaign_key, subject_ro, subject_en, body_ro, body_en)
select * from (values
  ('welcome', 'Bine ai venit la Auto Alerts', 'Welcome to Auto Alerts',
   'Contul tău este gata. Adaugă o mașină după verificarea oficială.',
   'Your account is ready. Add a car after the official check.'),
  ('holiday_christmas', 'Sărbători liniștite de la Auto Alerts', 'Season greetings from Auto Alerts',
   'Verifică din timp RCA și rovinieta.',
   'Check RCA and the vignette in time.'),
  ('holiday_new_year', 'La mulți ani de la Auto Alerts', 'Happy New Year from Auto Alerts',
   'Un an nou cu alerte la timp.',
   'A new year with timely alerts.')
) as seed(campaign_key, subject_ro, subject_en, body_ro, body_en)
where not exists (select 1 from public.mail_drafts);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, locale, roles)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(coalesce(new.email, 'user'), '@', 1)),
    case when new.raw_user_meta_data->>'locale' = 'en' then 'en' else 'ro' end,
    array['user']::text[]
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.has_entitlement(need text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    join public.roles r on r.id = any(p.roles)
    where p.id = auth.uid()
      and p.deactivated_at is null
      and need = any(r.entitlements)
  );
$$;

create or replace function public.admin_stats()
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_entitlement('admin.analytics') then
    raise exception 'forbidden';
  end if;
  return json_build_object(
    'users', (select count(*) from public.profiles),
    'vehicles', (select count(*) from public.vehicles),
    'activeDocuments', (select count(*) from public.documents where expires_on >= current_date),
    'handoffsRca', (select count(*) from public.handoff_events where kind = 'rca'),
    'handoffsRovinieta', (select count(*) from public.handoff_events where kind = 'rovinieta'),
    'emailsSent', (select count(*) from public.email_sends where status = 'sent'),
    'emailsFailed', (select count(*) from public.email_sends where status = 'failed')
  );
end;
$$;

alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.vehicle_groups enable row level security;
alter table public.vehicle_group_members enable row level security;
alter table public.documents enable row level security;
alter table public.history_events enable row level security;
alter table public.handoff_events enable row level security;
alter table public.notification_log enable row level security;
alter table public.mail_drafts enable row level security;
alter table public.email_sends enable row level security;
alter table public.roles enable row level security;

create policy "read own profile" on public.profiles for select using (id = auth.uid() or public.has_entitlement('admin.users.read'));
create policy "update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "own vehicles" on public.vehicles for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "own groups" on public.vehicle_groups for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "own group members" on public.vehicle_group_members for all
  using (exists (select 1 from public.vehicle_groups g where g.id = group_id and g.owner_id = auth.uid()))
  with check (exists (select 1 from public.vehicle_groups g where g.id = group_id and g.owner_id = auth.uid()));
create policy "own documents" on public.documents for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "own history" on public.history_events for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "insert handoff" on public.handoff_events for insert with check (user_id is null or user_id = auth.uid());
create policy "admin handoff read" on public.handoff_events for select using (public.has_entitlement('admin.analytics'));
create policy "own notifications" on public.notification_log for select using (owner_id = auth.uid());
create policy "admin drafts" on public.mail_drafts for all using (public.has_entitlement('marketing.panel')) with check (public.has_entitlement('marketing.email'));
create policy "admin sends" on public.email_sends for select using (public.has_entitlement('admin.analytics'));
create policy "read roles" on public.roles for select using (true);

grant execute on function public.has_entitlement(text) to authenticated, anon;
grant execute on function public.admin_stats() to authenticated;
