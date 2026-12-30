# Auto Alerts

Alerte RCA și rovinietă pentru România. Verificarea oficială se face pe **AIDA** și **eToll**. Aplicația nu face scraping și nu ocolește CAPTCHA.

Web + iOS + Android (Expo), română și engleză, cont opțional, garaj, alerte email, panou admin.

Proiectul curent:

- Supabase: `https://tdqahcpicwjddzwyupkq.supabase.co`
- Web: `https://auto-alerts.vercel.app`
- Prefix variabile locale: `AUTO_ALERTS`

## Rulare

```bash
npm install
npm run web
```

Deschide `http://localhost:8081`.

Valorile publice vin din environment, nu dintr-un `.env` local. Scripturile din `package.json` citesc variabilele de sistem și le mapează la `EXPO_PUBLIC_*` pentru Expo. `EXPO_NO_DOTENV=1` este setat automat, ca un fișier `.env` local să nu acopere valorile de sistem.

Pe telefon: `npm start`, apoi Expo Go. După ce schimbi variabilele Windows, deschide un terminal nou.

## Environment, per proiect

Fiecare proiect are un prefix în `project-env.json`. Pentru Auto Alerts prefixul este `AUTO_ALERTS`. Un alt proiect își alege alt prefix, de exemplu `CLUB_ADAKEEA`, și nu se calcă pe aceleași nume.

### Local, Windows

Pune valorile publice în variabilele **User** ale sistemului:

```powershell
powershell -File scripts/set-windows-env.ps1 -Name SUPABASE_URL -Value "https://YOUR_PROJECT.supabase.co"
powershell -File scripts/set-windows-env.ps1 -Name SUPABASE_ANON_KEY -Value "YOUR_PUBLISHABLE_OR_ANON_KEY"
powershell -File scripts/show-project-env.ps1
```

Numele salvate:

- `AUTO_ALERTS_SUPABASE_URL`
- `AUTO_ALERTS_SUPABASE_ANON_KEY`

La `npm run web` / `npm start` / `npm run export:web`, scriptul `scripts/with-project-env.mjs` le transformă în:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Expo poate inline-ui în bundle doar `process.env.EXPO_PUBLIC_*`. De aceea maparea se face la pornire.

Secretele rămân tot cu prefixul proiectului, dar **nu** sunt `EXPO_PUBLIC_*`:

- `AUTO_ALERTS_GOOGLE_CLIENT_ID`
- `AUTO_ALERTS_GOOGLE_CLIENT_SECRET`
- `AUTO_ALERTS_SMTP_USER`
- `AUTO_ALERTS_SMTP_PASS`

### Vercel

Pe proiectul Vercel, Preview + Production + Development:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Build-ul de pe Vercel citește environment-ul proiectului. Nu pune acolo Client Secret, parola Gmail sau `service_role`.

### Alt proiect

1. Copiază `scripts/with-project-env.mjs`, `scripts/set-windows-env.ps1`, `scripts/show-project-env.ps1`
2. Schimbă `prefix` în `project-env.json`
3. În `package.json`, rulează Expo prin `node scripts/with-project-env.mjs`
4. Setează variabilele Windows cu noul prefix
5. Pe Vercel, păstrează numele `EXPO_PUBLIC_*` cerute de Expo

## Supabase

Nu pune secretele în Git.

1. Proiectul este `tdqahcpicwjddzwyupkq`
2. Migrările din `supabase/migrations` se rulează în ordine
3. URL și cheia publishable / anon stau în environment, nu în `.env`
4. Repornește `npm run web` după ce setezi variabilele Windows

Primul admin:

```sql
update public.profiles
set roles = array['user','admin']
where email = 'EMAILUL_TAU';
```

## Google Authentication

Client ID și Client Secret se pun în **Supabase** și, local, în variabilele Windows cu prefixul proiectului. Nu le pune în `EXPO_PUBLIC_*` și nu în Git.

1. [Google Cloud Console](https://console.cloud.google.com/) → proiect nou, de exemplu `Auto Alerts`
2. APIs & Services → **OAuth consent screen**
   - User type: External
   - App name: `Auto Alerts`
   - scopes: `email`, `profile`, `openid`
   - cât timp app-ul e în Testing, adaugă emailul tău ca test user
3. APIs & Services → Credentials → **Create credentials** → **OAuth client ID**
   - Application type: **Web application**
   - Authorized JavaScript origins:
     - `http://localhost:8081`
     - `https://auto-alerts.vercel.app`
   - Authorized redirect URIs:
     - `https://tdqahcpicwjddzwyupkq.supabase.co/auth/v1/callback`
4. Copiază **Client ID** și **Client Secret**
5. Salvează-le local:

```powershell
powershell -File scripts/set-windows-env.ps1 -Name GOOGLE_CLIENT_ID -Value "CLIENT_ID"
powershell -File scripts/set-windows-env.ps1 -Name GOOGLE_CLIENT_SECRET -Value "CLIENT_SECRET"
```

6. Supabase → Authentication → Providers → Google → Enable
   - lipește Client ID și Client Secret
   - salvează
7. Supabase → Authentication → URL Configuration
   - Site URL: `https://auto-alerts.vercel.app`
   - Redirect URLs:
     - `http://localhost:8081/**`
     - `https://auto-alerts.vercel.app/**`
     - `https://*-adi3-2352.vercel.app/**`
     - `autoalerts://**`
     - `exp://**`

## Gmail SMTP

Parola de aplicație Gmail este secret. Stă în Windows, cu prefixul proiectului, și în secretele Edge Functions din Supabase.

1. Cont Google → Security → 2-Step Verification → **App passwords**
2. Creează o parolă pentru Mail, copiază cele 16 caractere
3. Salvează local:

```powershell
powershell -File scripts/set-windows-env.ps1 -Name SMTP_USER -Value "ADRESA_TA@gmail.com"
powershell -File scripts/set-windows-env.ps1 -Name SMTP_PASS -Value "xxxx xxxx xxxx xxxx"
```

4. Aceleași valori se pun pe **Supabase Edge Function secrets**, nu pe Vercel și nu în `EXPO_PUBLIC_*`:

```powershell
npx supabase secrets set `
  SMTP_HOST="smtp.gmail.com" `
  SMTP_PORT="465" `
  SMTP_SECURE="true" `
  SMTP_USER="ADRESA_TA@gmail.com" `
  SMTP_PASS="xxxx xxxx xxxx xxxx" `
  EMAIL_FROM="Auto Alerts <ADRESA_TA@gmail.com>" `
  ALERTS_CRON_SECRET="un-secret-lung" `
  ALERTS_ENABLED="true"
```

5. Deploy functions:

```powershell
npx supabase functions deploy expiry-alerts --no-verify-jwt
npx supabase functions deploy marketing-send
npx supabase functions deploy delete-account
npx supabase functions deploy admin-delete-user
```

6. Programează alertele zilnic (Supabase → Edge Functions → expiry-alerts → schedule), cu header `x-alerts-cron-secret`.

Pe Preview, setează `ALERTS_ENABLED=false`.

## GitHub, Vercel, preview pe PR

1. Repo: `https://github.com/MadaPetru/auto-alerts`
2. Vercel: `adi3-2352/auto-alerts`
3. Env Vercel (Preview + Production): `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`
4. Un Pull Request creează Preview pe Vercel
5. Merge pe `main` publică Production
6. Supabase → Project Settings → Integrations → GitHub
   - working directory: `.`
   - **Deploy to production**: on
   - la merge pe `main` se aplică migrările și funcțiile

Preview izolat de bază de date (branching) cere **Supabase Pro**. Pe Free, Preview-ul web tot apare, dar folosește același proiect Supabase.

Nu urca pe `main` până când GitHub are aplicația Auto Alerts, nu starter-ul Expo. Un deploy din starter ar înlocui site-ul live.

## Stack

- Expo Router (iOS, Android, web)
- Supabase Auth + Postgres + Edge Functions
- Vercel pentru web
