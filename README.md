# Auto Alerts

Alerte RCA și rovinietă pentru România. Verificarea oficială se face pe **AIDA** și **eToll**. Aplicația nu face scraping și nu ocolește CAPTCHA.

MVP: web + mobile (Expo), română și engleză, cont opțional, garaj, alerte email, panou admin.

## Rulare locală (fără Google, fără SMTP)

```bash
npm install
npm run web
```

Deschide `http://localhost:8081`.

Fără `EXPO_PUBLIC_SUPABASE_*`, aplicația pornește în **mod demo**:

- `demo@autoalerts.ro` / `demo1234`
- `admin@autoalerts.ro` / `demo1234`

Poți verifica un număr, confirma o dată și vedea garajul. Emailurile reale nu pleacă în modul demo.

Pe telefon: `npm start`, apoi Expo Go.

## Ce testezi local

1. Schimbă limba RO / EN
2. Verifică RCA sau rovinieta fără cont (hand-off către site-ul oficial)
3. Creează cont sau intră cu userul demo
4. Confirmă o dată de expirare și vezi Garaj + Alerte
5. Creează o etichetă sau o flotă
6. Intră cu adminul demo și deschide panoul Admin

## După test: Supabase, Google, SMTP

Nu pune secretele în Git. După ce aplicația merge local, urmează pașii de mai jos.

### 1. Proiect Supabase

1. Creează un proiect pe [supabase.com](https://supabase.com)
2. Rulează migrările din `supabase/migrations` în SQL Editor, în ordine
3. Copiază URL și anon key:

```bash
copy .env.example .env
```

4. Completează:

```
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

5. Repornește `npm run web`

Primul admin:

```sql
update public.profiles
set roles = array['user','admin']
where email = 'EMAILUL_TAU';
```

### 2. Google Authentication

Nu trimite Client Secret în chat și nu îl pune în repo.

1. Deschide [Google Cloud Console](https://console.cloud.google.com/)
2. Creează un proiect, de exemplu `Auto Alerts`
3. APIs & Services → **OAuth consent screen**
   - External
   - App name: `Auto Alerts`
   - scopes: `email`, `profile`, `openid`
   - adaugă-ți emailul ca test user cât timp app-ul e în Testing
4. APIs & Services → Credentials → **OAuth client ID** → Web application
   - Authorized JavaScript origins:
     - `http://localhost:8081`
     - domeniul Vercel, după deploy
   - Authorized redirect URIs:
     - `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
5. Copiază **Client ID** și **Client Secret**
6. Supabase Dashboard → Authentication → Providers → Google → Enable
   - lipește Client ID și Client Secret
   - salvează
7. Supabase → Authentication → URL Configuration
   - Site URL: domeniul de producție, sau `http://localhost:8081` cât testezi
   - Redirect URLs:
     - `http://localhost:8081/**`
     - `https://YOUR-VERCEL-APP.vercel.app/**`
     - `https://*-YOUR-TEAM.vercel.app/**`
     - `autoalerts://**`
     - `exp://**`

Google Login rămâne oprit în demo. După pașii de mai sus, butonul **Continuă cu Google** folosește Supabase.

### 3. Gmail SMTP

1. Cont Google → 2-Step Verification → **App passwords**
2. Copiază parola de 16 caractere
3. Setează secretele pe **Supabase**, nu pe Vercel:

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

4. Deploy functions:

```powershell
npx supabase functions deploy expiry-alerts --no-verify-jwt
npx supabase functions deploy marketing-send
npx supabase functions deploy delete-account
npx supabase functions deploy admin-delete-user
```

5. Programează alertele zilnic (Supabase → Edge Functions → expiry-alerts → schedule), cu header `x-alerts-cron-secret`.

Pe Preview, setează `ALERTS_ENABLED=false` ca să nu plece mailuri de test.

### 4. GitHub, Vercel, preview pe PR

1. Creează repo-ul GitHub și urcă proiectul pe `main`
2. Importă repo-ul în Vercel
3. Env Vercel (Preview + Production): `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`
4. Un Pull Request creează Preview pe Vercel
5. Merge pe `main` publică Production
6. Supabase → Project Settings → Integrations → GitHub
   - working directory: `.`
   - **Deploy to production**: on
   - la merge pe `main` se aplică migrările și funcțiile

Preview izolat de bază de date (branching) cere **Supabase Pro**. Pe Free, Preview-ul web tot apare, dar folosește același proiect Supabase.

Nu folosi force push pe `main`.

## Stack

- Expo Router (iOS, Android, web)
- Supabase Auth + Postgres + Edge Functions
- Vercel pentru web
