import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const boot = readFileSync(join(process.cwd(), 'scripts/static-boot.js'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/^\s+/gm, '')
  .replace(/\n+/g, '');
const legalSource = readFileSync(join(process.cwd(), 'src/content/legal.ts'), 'utf8');
const year = new Date().getFullYear();

function extractObject(name) {
  const start = legalSource.indexOf(`const ${name}`);
  const brace = legalSource.indexOf('{', start);
  let depth = 0;
  for (let i = brace; i < legalSource.length; i += 1) {
    if (legalSource[i] === '{') depth += 1;
    if (legalSource[i] === '}') depth -= 1;
    if (depth === 0) {
      return new Function('updatedRo', `return ${legalSource.slice(brace, i + 1)}`)('Actualizat: 30 decembrie 2026');
    }
  }
  throw new Error(`Could not extract ${name}`);
}

const legal = {
  privacy: extractObject('privacyRo'),
  terms: extractObject('termsRo'),
  cookies: extractObject('cookiesRo'),
  gdpr: extractObject('gdprRo'),
};
legal.privacy.updated = 'Actualizat: 30 decembrie 2026';
legal.terms.updated = 'Actualizat: 30 decembrie 2026';
legal.cookies.updated = 'Actualizat: 30 decembrie 2026';
legal.gdpr.updated = 'Actualizat: 30 decembrie 2026';

const icons = {
  search: `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"></circle><path d="M16.2 16.2 20.5 20.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>`,
  car: `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 15.5 6.2 10h11.6l1.7 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path><path d="M3.5 15.5h17v3.2h-17z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path><circle cx="7.2" cy="18.7" r="1.3" fill="none" stroke="currentColor" stroke-width="1.8"></circle><circle cx="16.8" cy="18.7" r="1.3" fill="none" stroke="currentColor" stroke-width="1.8"></circle></svg>`,
  bell: `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.2 9.2a5.8 5.8 0 0 1 11.6 0c0 6.2 2.4 6.4 2.4 8.3H3.8c0-1.9 2.4-2.1 2.4-8.3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"></path><path d="M10 20.2a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>`,
  person: `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"></circle><path d="M5.2 19.5c1.4-3.3 3.8-5 6.8-5s5.4 1.7 6.8 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>`,
};

const css = `
:root { color-scheme: light; }
* { box-sizing: border-box; }
html, body { margin: 0; min-height: 100%; background: #F3F6F8; color: #0B1F2A; font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; }
a { color: inherit; }
.page { max-width: 920px; margin: 0 auto; padding: 16px 16px 112px; display: flex; flex-direction: column; gap: 16px; }
.header { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.brand { display: flex; align-items: center; gap: 8px; text-decoration: none; }
.brand img { width: 40px; height: 40px; border-radius: 14px; display: block; }
.brand strong { display: block; font-size: 20px; font-weight: 800; }
.brand span { display: block; color: #4A6270; font-size: 13px; margin-top: 1px; }
.langs { display: flex; background: #E7EEF2; border-radius: 999px; padding: 3px; gap: 2px; }
.langs a { text-decoration: none; border-radius: 999px; padding: 6px 12px; font-weight: 800; font-size: 12px; color: #4A6270; }
.langs a[aria-current="page"] { background: #fff; color: #0C4A5C; }
.card, .faq { background: #fff; border: 1px solid #D7E1E7; border-radius: 22px; box-shadow: 0 8px 18px rgba(11,31,42,.08); padding: 16px; display: flex; flex-direction: column; gap: 10px; }
h1, h2, h3, p { margin: 0; }
h1 { font-size: 28px; letter-spacing: -.4px; }
.muted, .card p, .faq p { color: #4A6270; line-height: 22px; }
label { display: flex; flex-direction: column; gap: 6px; font-weight: 700; }
input[type="text"], input[type="email"], input[type="password"] { border: 1px solid #D7E1E7; border-radius: 14px; padding: 12px 14px; font: inherit; }
.btn, button.btn { display: block; width: 100%; text-align: center; text-decoration: none; border: 0; border-radius: 14px; padding: 14px 16px; font-weight: 800; cursor: pointer; }
.btn.primary, button.primary { background: #0C4A5C; color: #fff; }
.btn.ghost, button.ghost { background: #fff; color: #0C4A5C; border: 1px solid #D7E1E7; }
.row { display: flex; gap: 8px; }
.row .btn { flex: 1; }
.check { display: flex; gap: 10px; align-items: flex-start; }
.footer { display: flex; flex-direction: column; gap: 8px; padding-top: 8px; }
.footer p { color: #4A6270; font-size: 13px; }
.footer nav { display: flex; flex-wrap: wrap; gap: 16px; }
.footer a { color: #0C4A5C; font-weight: 700; text-decoration: none; }
.tabs { position: fixed; left: 0; right: 0; bottom: 0; height: 64px; background: #fff; border-top: 1px solid #D7E1E7; display: flex; }
.tabs a { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; text-decoration: none; color: #4A6270; font-size: 11px; font-weight: 700; }
.tabs a[aria-current="page"] { color: #0C4A5C; }
.cookie { position: fixed; left: 12px; right: 12px; bottom: 78px; max-width: 920px; margin: 0 auto; background: #fff; border: 1px solid #D7E1E7; border-radius: 22px; padding: 12px; display: none; gap: 8px; box-shadow: 0 8px 18px rgba(11,31,42,.08); }
.cookie.show { display: flex; flex-direction: column; }
.cookie .row { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; }
.cookie a { color: #0C4A5C; font-weight: 700; }
.cookie button { margin-left: auto; background: #0C4A5C; color: #fff; border: 0; border-radius: 14px; padding: 10px 12px; font-weight: 700; }
.error { color: #B42318; font-weight: 600; }
.busy { display: none; position: fixed; inset: 0; background: rgba(11,31,42,.48); align-items: center; justify-content: center; z-index: 40; }
.busy.show { display: flex; }
.busy-card { background: #fff; border-radius: 22px; padding: 24px 28px; display: flex; flex-direction: column; align-items: center; gap: 12px; min-width: 180px; box-shadow: 0 8px 18px rgba(11,31,42,.08); }
.spin { width: 28px; height: 28px; border: 3px solid #D7E1E7; border-top-color: #0C4A5C; border-radius: 50%; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.toast { display: none; position: fixed; left: 16px; right: 16px; bottom: 88px; max-width: 520px; margin: 0 auto; border-radius: 14px; padding: 14px 16px; color: #fff; font-weight: 700; z-index: 50; box-shadow: 0 8px 18px rgba(11,31,42,.08); }
.toast.show { display: block; }
.toast.ok { background: #0E7A4B; }
.toast.err { background: #C0352B; }
button.btn[disabled] { opacity: .55; cursor: wait; }
`;

function seoHead(file) {
  const html = readFileSync(join(dist, file), 'utf8');
  const match = html.match(/<head>([\s\S]*?)<\/head>/i);
  if (!match) throw new Error(`Missing head in ${file}`);
  return match[1]
    .replace(/<link rel="preload" href="\/_expo\/[^"]+"[^>]*>/g, '')
    .replace(/<link rel="stylesheet" href="\/_expo\/[^"]+"[^>]*>/g, '')
    .replace(/<link rel="preconnect" href="https:\/\/tdqahcpicwjddzwyupkq\.supabase\.co"\s*\/?>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '');
}

function bootConfig(file) {
  const html = readFileSync(join(dist, file), 'utf8');
  const match = html.match(/<script type="application\/json" id="aa-boot-config">([\s\S]*?)<\/script>/);
  if (match) return match[1];
  return JSON.stringify({
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
    supabaseAnon: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
    scripts: [],
  }).replace(/</g, '\\u003c');
}

function legalBody(kind) {
  const doc = legal[kind];
  return `
    <h1>${doc.title}</h1>
    <p class="muted">${doc.updated}</p>
    <p class="muted">${doc.intro}</p>
    ${doc.sections
      .map(
        (section) => `<section class="card"><h2>${section.heading}</h2>${section.body
          .map((paragraph) => `<p>${paragraph}</p>`)
          .join('')}</section>`,
      )
      .join('')}
  `;
}

const pages = {
  'check/rca.html': {
    tab: '/',
    body: `
      <a class="btn ghost" href="/">Înapoi</a>
      <h1>Verificare RCA</h1>
      <form class="card" id="check-form">
        <label>Număr de înmatriculare<input id="plate" name="plate" type="text" autocomplete="off" /></label>
        <p class="muted">Exemplu: B123ABC, fără spații</p>
        <label>Serie șasiu (VIN) (Opțional)<input id="vin" name="vin" type="text" autocomplete="off" /></label>
        <p class="muted">Necesară la eToll. Opțională la RCA, dar mai precisă.</p>
        <p class="error" id="form-error" hidden></p>
        <button class="btn primary" id="start" type="submit">Continuă spre verificarea oficială</button>
      </form>
      <div id="handoff" hidden></div>
    `,
  },
  'check/rovinieta.html': {
    tab: '/',
    body: `
      <a class="btn ghost" href="/">Înapoi</a>
      <h1>Verificare rovinietă</h1>
      <form class="card" id="check-form">
        <label>Număr de înmatriculare<input id="plate" name="plate" type="text" autocomplete="off" /></label>
        <p class="muted">Exemplu: B123ABC, fără spații</p>
        <label>Serie șasiu (VIN) (Obligatoriu)<input id="vin" name="vin" type="text" autocomplete="off" /></label>
        <p class="muted">Necesară la eToll. Opțională la RCA, dar mai precisă.</p>
        <label>Serie certificat de înmatriculare<input id="serial" name="serial" type="text" autocomplete="off" /></label>
        <p class="muted">Cerută de formularul oficial eToll.</p>
        <p class="error" id="form-error" hidden></p>
        <button class="btn primary" id="start" type="submit">Continuă spre verificarea oficială</button>
      </form>
      <div id="handoff" hidden></div>
    `,
  },
  'legal/privacy.html': { tab: '', body: legalBody('privacy') },
  'legal/terms.html': { tab: '', body: legalBody('terms') },
  'legal/cookies.html': { tab: '', body: legalBody('cookies') },
  'legal/gdpr.html': { tab: '', body: legalBody('gdpr') },
  'login.html': {
    tab: '',
    body: `
      <h1>Autentificare</h1>
      <form class="card" id="login-form">
        <label>Email<input id="email" name="email" type="email" autocomplete="email" /></label>
        <label>Parolă<input id="password" name="password" type="password" autocomplete="current-password" /></label>
        <p class="error" id="form-error" hidden></p>
        <button class="btn primary" id="login" type="submit">Autentificare</button>
        <button class="btn ghost" id="google" type="button">Continuă cu Google</button>
      </form>
      <p><a href="/register">Nu ai cont? Creează unul.</a></p>
    `,
  },
  'register.html': {
    tab: '',
    body: `
      <h1>Creează cont</h1>
      <form class="card" id="register-form">
        <label>Nume<input id="display-name" name="displayName" type="text" autocomplete="name" /></label>
        <label>Email<input id="email" name="email" type="email" autocomplete="email" /></label>
        <label>Parolă<input id="password" name="password" type="password" autocomplete="new-password" /></label>
        <label class="check"><input id="accept-legal" type="checkbox" /> Accept termenii și politica de confidențialitate.</label>
        <p><a href="/legal/terms">Termeni</a> · <a href="/legal/privacy">Confidențialitate</a></p>
        <label class="check"><input id="marketing" type="checkbox" /> Vreau să primesc emailuri despre Auto Alerts. Mă pot dezabona oricând.</label>
        <p class="error" id="form-error" hidden></p>
        <button class="btn primary" id="register" type="submit">Creează cont</button>
        <button class="btn ghost" id="google" type="button">Continuă cu Google</button>
      </form>
      <p><a href="/login">Ai deja cont? Autentifică-te.</a></p>
    `,
  },
  'garage.html': {
    tab: '/garage',
    body: `
      <h1>Garaj</h1>
      <div class="card">
        <p class="muted">Poți verifica fără cont. Alertele și garajul cer autentificare.</p>
        <a class="btn primary" href="/login">Autentificare</a>
      </div>
    `,
  },
  'alerts.html': {
    tab: '/alerts',
    body: `
      <h1>Alerte</h1>
      <div class="card">
        <p class="muted">Poți verifica fără cont. Alertele și garajul cer autentificare.</p>
        <a class="btn primary" href="/login">Autentificare</a>
      </div>
    `,
  },
  'account.html': {
    tab: '/account',
    body: `
      <h1>Cont</h1>
      <div class="card">
        <p class="muted">Contul păstrează garajul și alertele.</p>
        <div class="row">
          <a class="btn primary" href="/login">Autentificare</a>
          <a class="btn ghost" href="/register">Creează cont</a>
        </div>
      </div>
    `,
  },
  'admin.html': {
    tab: '',
    body: `
      <h1>Admin</h1>
      <div class="card"><p class="muted">Nu ai acces la panoul de admin.</p></div>
    `,
  },
  'vehicle.html': {
    tab: '/garage',
    body: `
      <h1>Garaj</h1>
      <div class="card">
        <p class="muted">Autentifică-te ca să vezi detaliile vehiculului.</p>
        <a class="btn primary" href="/login">Autentificare</a>
      </div>
    `,
  },
};

function render(file, page) {
  const current = page.tab;
  return `<!DOCTYPE html>
<html lang="ro">
<head>
${seoHead(file)}
<style>${css}</style>
</head>
<body>
  <div class="page">
    <header class="header">
      <a class="brand" href="/">
        <img src="/header-icon.png" width="40" height="40" alt="Auto Alerts" />
        <span><strong>Auto Alerts</strong><span>Alerte RCA și rovinietă</span></span>
      </a>
      <nav class="langs" aria-label="Language">
        <a href="/" hreflang="ro" aria-current="page" aria-label="RO Română">RO</a>
        <a href="/en" hreflang="en" aria-label="EN English">EN</a>
      </nav>
    </header>
    ${page.body}
    <footer class="footer">
      <p>© ${year} Auto Alerts</p>
      <nav>
        <a href="/legal/privacy">Confidențialitate</a>
        <a href="/legal/terms">Termeni</a>
        <a href="/legal/cookies">Cookie-uri</a>
        <a href="/legal/gdpr">GDPR</a>
      </nav>
    </footer>
  </div>
  <nav class="tabs" aria-label="Primary">
    <a href="/" ${current === '/' ? 'aria-current="page"' : ''}>${icons.search}Verifică</a>
    <a href="/garage" ${current === '/garage' ? 'aria-current="page"' : ''}>${icons.car}Garaj</a>
    <a href="/alerts" ${current === '/alerts' ? 'aria-current="page"' : ''}>${icons.bell}Alerte</a>
    <a href="/account" ${current === '/account' ? 'aria-current="page"' : ''}>${icons.person}Cont</a>
  </nav>
  <div class="cookie" id="cookie" role="dialog" aria-label="Folosim stocare locală necesară pentru sesiune și limbă. Nu folosim cookie-uri de publicitate.">
    <p>Folosim stocare locală necesară pentru sesiune și limbă. Nu folosim cookie-uri de publicitate.</p>
    <div class="row">
      <a href="/legal/cookies">Cookie-uri</a>
      <a href="/legal/privacy">Confidențialitate</a>
      <button type="button" id="cookie-accept">Am înțeles</button>
    </div>
  </div>
  <div class="busy" id="aa-busy" hidden>
    <div class="busy-card" role="status" aria-live="polite">
      <div class="spin" aria-hidden="true"></div>
      <p id="aa-busy-text">Așteaptă puțin…</p>
    </div>
  </div>
  <div class="toast" id="aa-toast" role="status" aria-live="polite"></div>
  <script type="application/json" id="aa-boot-config">${bootConfig(file)}</script>
  <script>${boot}</script>
</body>
</html>`;
}

for (const [file, page] of Object.entries(pages)) {
  writeFileSync(join(dist, file), render(file, page));
}

console.log('Wrote lightweight public pages');
