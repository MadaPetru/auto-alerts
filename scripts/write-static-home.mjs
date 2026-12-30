import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const indexPath = join(dist, 'index.html');
const spaPath = join(dist, 'spa.html');
const currentIndex = readFileSync(indexPath, 'utf8');
if (currentIndex.includes('__EXPO_ROUTER_HYDRATE__')) {
  copyFileSync(indexPath, spaPath);
}
const source = readFileSync(spaPath, 'utf8');
const headMatch = source.match(/<head>([\s\S]*?)<\/head>/i);
if (!headMatch) {
  console.error('dist/index.html is missing a head element');
  process.exit(1);
}

const head = headMatch[1]
  .replace(/<link rel="preload" href="\/_expo\/[^"]+" as="script"\s*\/?>/g, '')
  .replace(/<link rel="preload" href="\/_expo\/[^"]+" as="style"\s*\/?>/g, '')
  .replace(/<link rel="stylesheet" href="\/_expo\/static\/css\/[^"]+"\s*\/?>/g, '')
  .replace(/<style id="expo-reset">[\s\S]*?<\/style>/g, '')
  .replace(/<style id="react-native-stylesheet">[\s\S]*?<\/style>/g, '')
  .replace(/<link rel="preconnect" href="https:\/\/tdqahcpicwjddzwyupkq\.supabase\.co"\s*\/?>/g, '');

function localizeHead(sourceHead, locale) {
  if (locale !== 'en') return sourceHead;
  const title = 'Auto Alerts | RCA and vignette alerts';
  const description =
    'Check RCA on AIDA and the vignette on eToll. Confirm the expiry date and get alerts before it lapses.';
  const url = 'https://auto-alerts.vercel.app/en';
  return sourceHead
    .replace(/<title>[^<]*<\/title>/i, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/i, `<meta name="description" content="${description}"/>`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${url}"/>`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${title}"/>`)
    .replace(
      /<meta property="og:description" content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${description}"/>`,
    )
    .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${url}"/>`)
    .replace(/<meta property="og:locale" content="[^"]*"\s*\/?>/i, '<meta property="og:locale" content="en_US"/>')
    .replace(/<meta name="twitter:title" content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${title}"/>`)
    .replace(
      /<meta name="twitter:description" content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${description}"/>`,
    );
}

const year = new Date().getFullYear();

const copy = {
  ro: {
    lang: 'ro',
    path: '/',
    otherPath: '/en',
    tagline: 'Alerte RCA și rovinietă',
    title: 'Verifică și primește alerte înainte să expire',
    subtitle:
      'Te trimitem pe AIDA pentru RCA și pe eToll pentru rovinietă. După verificare, dacă ai cont, salvăm data și te anunțăm din timp.',
    checkRca: 'Verifică RCA',
    checkRcaHint: 'Redirecționare către AIDA, baza oficială BAAR.',
    checkRovinieta: 'Verifică rovinieta',
    checkRovinietaHint: 'Redirecționare către eToll / TollRo, portalul CNAIR.',
    noAccount: 'Poți verifica fără cont. Alertele și garajul cer autentificare.',
    faqTitle: 'Întrebări frecvente',
    faqOfficial: 'Auto Alerts verifică automat RCA sau rovinieta?',
    faqOfficialBody:
      'Nu. Te trimitem pe AIDA pentru RCA și pe eToll pentru rovinietă. Verificarea oficială se face acolo, în sesiunea ta.',
    faqAlerts: 'De unde vin alertele de expirare?',
    faqAlertsBody:
      'Alertele folosesc data pe care o confirmi după verificarea oficială. Nu preluăm automat rezultatul de pe AIDA sau eToll.',
    faqAccount: 'Am nevoie de cont ca să verific?',
    faqAccountBody: 'Nu. Poți verifica fără cont. Contul este necesar pentru garaj și alerte.',
    register: 'Creează cont',
    login: 'Autentificare',
    privacy: 'Confidențialitate',
    terms: 'Termeni',
    cookies: 'Cookie-uri',
    gdpr: 'GDPR',
    check: 'Verifică',
    garage: 'Garaj',
    alerts: 'Alerte',
    account: 'Cont',
    banner: 'Folosim stocare locală necesară pentru sesiune și limbă. Nu folosim cookie-uri de publicitate.',
    accept: 'Am înțeles',
  },
  en: {
    lang: 'en',
    path: '/en',
    otherPath: '/',
    tagline: 'RCA and vignette alerts',
    title: 'Check now and get alerts before expiry',
    subtitle:
      'We send you to AIDA for RCA and to eToll for the vignette. After you check, if you have an account, we save the date and remind you in time.',
    checkRca: 'Check RCA',
    checkRcaHint: 'Redirect to AIDA, the official BAAR database.',
    checkRovinieta: 'Check vignette',
    checkRovinietaHint: 'Redirect to eToll / TollRo, the CNAIR portal.',
    noAccount: 'You can check without an account. Alerts and the garage need sign-in.',
    faqTitle: 'Frequently asked questions',
    faqOfficial: 'Does Auto Alerts check RCA or the vignette automatically?',
    faqOfficialBody:
      'No. We send you to AIDA for RCA and to eToll for the vignette. The official check happens there, in your own session.',
    faqAlerts: 'Where do the expiry alerts come from?',
    faqAlertsBody:
      'Alerts use the date you confirm after the official check. We do not pull the result from AIDA or eToll automatically.',
    faqAccount: 'Do I need an account to check?',
    faqAccountBody: 'No. You can check without an account. An account is needed for the garage and alerts.',
    register: 'Create account',
    login: 'Sign in',
    privacy: 'Privacy',
    terms: 'Terms',
    cookies: 'Cookies',
    gdpr: 'GDPR',
    check: 'Check',
    garage: 'Garage',
    alerts: 'Alerts',
    account: 'Account',
    banner: 'We use necessary local storage for the session and language. We do not use advertising cookies.',
    accept: 'Got it',
  },
};

const icons = {
  shield: `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.4 19.2 6v5.4c0 4.4-3 7.3-7.2 8.4-4.2-1.1-7.2-4-7.2-8.4V6L12 3.4Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path><path d="M8.8 12.1 11 14.3 15.4 9.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  car: `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 15.5 6.2 10h11.6l1.7 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path><path d="M3.5 15.5h17v3.2h-17z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path><circle cx="7.2" cy="18.7" r="1.3" fill="none" stroke="currentColor" stroke-width="1.8"></circle><circle cx="16.8" cy="18.7" r="1.3" fill="none" stroke="currentColor" stroke-width="1.8"></circle></svg>`,
  search: `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"></circle><path d="M16.2 16.2 20.5 20.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>`,
  bell: `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.2 9.2a5.8 5.8 0 0 1 11.6 0c0 6.2 2.4 6.4 2.4 8.3H3.8c0-1.9 2.4-2.1 2.4-8.3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"></path><path d="M10 20.2a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>`,
  person: `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"></circle><path d="M5.2 19.5c1.4-3.3 3.8-5 6.8-5s5.4 1.7 6.8 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>`,
};

const css = `
:root { color-scheme: light; }
* { box-sizing: border-box; }
html, body { margin: 0; min-height: 100%; height: auto; overflow: auto; background: #F3F6F8; color: #0B1F2A; font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; }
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
.hero { background: #0C4A5C; color: #fff; border-radius: 22px; padding: 24px; display: flex; flex-direction: column; gap: 8px; box-shadow: 0 8px 18px rgba(11,31,42,.08); }
.kicker { margin: 0; color: #B9D7E1; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; font-size: 12px; }
.hero h1 { margin: 0; font-size: 30px; line-height: 36px; letter-spacing: -.6px; }
.hero p { margin: 0; color: #D5E7ED; font-size: 16px; line-height: 24px; }
.card, .faq, .action { background: #fff; border: 1px solid #D7E1E7; border-radius: 22px; box-shadow: 0 8px 18px rgba(11,31,42,.08); }
.action { display: block; text-decoration: none; padding: 16px; }
.action + .action { margin-top: 12px; }
.icon { width: 44px; height: 44px; border-radius: 14px; display: flex; align-items: center; justify-content: center; margin-bottom: 8px; }
.action h2 { margin: 0 0 8px; font-size: 20px; }
.action p, .muted, .faq p { margin: 0; color: #4A6270; line-height: 21px; }
.faq { padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.faq h2, .faq h3 { margin: 0; }
.faq h2 { font-size: 20px; }
.faq h3 { font-size: 16px; }
.auth { display: flex; gap: 8px; }
.auth a { flex: 1; text-align: center; text-decoration: none; border-radius: 14px; padding: 14px 16px; font-weight: 800; }
.auth .primary { background: #0C4A5C; color: #fff; }
.auth .ghost { background: #fff; color: #0C4A5C; border: 1px solid #D7E1E7; }
.footer { display: flex; flex-direction: column; gap: 8px; padding-top: 8px; }
.footer p { margin: 0; color: #4A6270; font-size: 13px; }
.footer nav { display: flex; flex-wrap: wrap; gap: 16px; }
.footer a { color: #0C4A5C; font-weight: 700; text-decoration: none; }
.tabs { position: fixed; left: 0; right: 0; bottom: 0; height: 64px; background: #fff; border-top: 1px solid #D7E1E7; display: flex; }
.tabs a { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; text-decoration: none; color: #4A6270; font-size: 11px; font-weight: 700; }
.tabs a[aria-current="page"] { color: #0C4A5C; }
.cookie { position: fixed; left: 12px; right: 12px; bottom: 78px; max-width: 920px; margin: 0 auto; background: #fff; border: 1px solid #D7E1E7; border-radius: 22px; padding: 12px; display: none; gap: 8px; box-shadow: 0 8px 18px rgba(11,31,42,.08); }
.cookie.show { display: flex; flex-direction: column; }
.cookie p { margin: 0; line-height: 21px; }
.cookie .row { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; }
.cookie a { color: #0C4A5C; font-weight: 700; }
.cookie button { margin-left: auto; background: #0C4A5C; color: #fff; border: 0; border-radius: 14px; padding: 10px 12px; font-weight: 700; }
`;

function page(locale) {
  const t = copy[locale];
  const htmlLang = t.lang;
  return `<!DOCTYPE html>
<html lang="${htmlLang}">
<head>
${localizeHead(head, locale)}
<style>${css}</style>
</head>
<body>
  <div class="page">
    <header class="header">
      <a class="brand" href="${t.path}">
        <img src="/header-icon.png" width="40" height="40" alt="Auto Alerts" />
        <span><strong>Auto Alerts</strong><span>${t.tagline}</span></span>
      </a>
      <nav class="langs" aria-label="Language">
        <a href="/" hreflang="ro" ${locale === 'ro' ? 'aria-current="page"' : ''} aria-label="RO Română">RO</a>
        <a href="/en" hreflang="en" ${locale === 'en' ? 'aria-current="page"' : ''} aria-label="EN English">EN</a>
      </nav>
    </header>
    <section class="hero">
      <p class="kicker">${t.tagline}</p>
      <h1>${t.title}</h1>
      <p>${t.subtitle}</p>
    </section>
    <a class="action" href="/check/rca">
      <div class="icon" style="background:#E4F1F5;color:#0C4A5C">${icons.shield}</div>
      <h2>${t.checkRca}</h2>
      <p>${t.checkRcaHint}</p>
    </a>
    <a class="action" href="/check/rovinieta">
      <div class="icon" style="background:#FBE8D4;color:#E07A1F">${icons.car}</div>
      <h2>${t.checkRovinieta}</h2>
      <p>${t.checkRovinietaHint}</p>
    </a>
    <p class="muted">${t.noAccount}</p>
    <section class="faq">
      <h2>${t.faqTitle}</h2>
      <h3>${t.faqOfficial}</h3>
      <p>${t.faqOfficialBody}</p>
      <h3>${t.faqAlerts}</h3>
      <p>${t.faqAlertsBody}</p>
      <h3>${t.faqAccount}</h3>
      <p>${t.faqAccountBody}</p>
    </section>
    <div class="auth">
      <a class="primary" href="/register">${t.register}</a>
      <a class="ghost" href="/login">${t.login}</a>
    </div>
    <footer class="footer">
      <p>© ${year} Auto Alerts</p>
      <nav>
        <a href="/legal/privacy">${t.privacy}</a>
        <a href="/legal/terms">${t.terms}</a>
        <a href="/legal/cookies">${t.cookies}</a>
        <a href="/legal/gdpr">${t.gdpr}</a>
      </nav>
    </footer>
  </div>
  <nav class="tabs" aria-label="Primary">
    <a href="${t.path}" aria-current="page">${icons.search}${t.check}</a>
    <a href="/garage">${icons.car}${t.garage}</a>
    <a href="/alerts">${icons.bell}${t.alerts}</a>
    <a href="/account">${icons.person}${t.account}</a>
  </nav>
  <div class="cookie" id="cookie" role="dialog" aria-label="${t.banner}">
    <p>${t.banner}</p>
    <div class="row">
      <a href="/legal/cookies">${t.cookies}</a>
      <a href="/legal/privacy">${t.privacy}</a>
      <button type="button" id="cookie-accept">${t.accept}</button>
    </div>
  </div>
  <script>
    (function () {
      try {
        if (localStorage.getItem('autoalerts.cookie-notice') !== 'accepted') {
          document.getElementById('cookie').classList.add('show');
        }
        document.getElementById('cookie-accept').addEventListener('click', function () {
          localStorage.setItem('autoalerts.cookie-notice', 'accepted');
          document.getElementById('cookie').classList.remove('show');
        });
        document.querySelectorAll('.langs a').forEach(function (link) {
          link.addEventListener('click', function () {
            localStorage.setItem('autoalerts.locale', link.getAttribute('hreflang'));
          });
        });
      } catch (e) {}
    })();
  </script>
</body>
</html>`;
}

writeFileSync(join(dist, 'index.html'), page('ro'));
writeFileSync(join(dist, 'en.html'), page('en'));
console.log('Wrote static home pages for / and /en');
