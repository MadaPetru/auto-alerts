import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const legalSource = readFileSync(join(process.cwd(), 'src/content/legal.ts'), 'utf8');

function extractObject(name, updated) {
  const start = legalSource.indexOf(`const ${name}`);
  const brace = legalSource.indexOf('{', start);
  let depth = 0;
  for (let i = brace; i < legalSource.length; i += 1) {
    if (legalSource[i] === '{') depth += 1;
    if (legalSource[i] === '}') depth -= 1;
    if (depth === 0) {
      return new Function('updatedRo', 'updatedEn', `return ${legalSource.slice(brace, i + 1)}`)(
        'Actualizat: 30 decembrie 2026',
        'Updated: 30 December 2026',
      );
    }
  }
  throw new Error(`Could not extract ${name}`);
}

function writeMd(relativePath, contents) {
  const target = join(dist, relativePath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${contents.trim()}\n`);
}

function legalMarkdown(doc) {
  const lines = [`# ${doc.title}`, '', doc.updated, '', doc.intro, ''];
  for (const section of doc.sections) {
    lines.push(`## ${section.heading}`, '');
    for (const paragraph of section.body) lines.push(paragraph, '');
  }
  return lines.join('\n');
}

writeFileSync(join(dist, 'llms.txt'), readFileSync(join(process.cwd(), 'public/llms.txt')));

writeMd(
  'index.md',
  `# Auto Alerts

> Verifică RCA pe AIDA și rovinieta pe eToll, apoi primește alerte înainte de expirare.

Auto Alerts te trimite pe site-ul oficial pentru verificare. Nu interoghează AIDA sau eToll și nu ocolește CAPTCHA.

## Verifică RCA

Pornește verificarea RCA și continuă pe [AIDA](https://www.aida.info.ro/polite-rca).

## Verifică rovinieta

Pornește verificarea rovinietei și continuă pe [eToll / CNAIR](https://portal.etoll.ro/verificare-rovinieta).

## Cont

Poți verifica fără cont. Garajul și alertele cer autentificare.

## Întrebări frecvente

### Auto Alerts verifică automat RCA sau rovinieta?

Nu. Te trimitem pe AIDA pentru RCA și pe eToll pentru rovinietă. Verificarea oficială se face acolo, în sesiunea ta.

### De unde vin alertele de expirare?

Alertele folosesc data pe care o confirmi după verificarea oficială. Nu preluăm automat rezultatul de pe AIDA sau eToll.

### Am nevoie de cont ca să verific?

Nu. Poți verifica fără cont. Contul este necesar pentru garaj și alerte.
`,
);

writeMd(
  'en.md',
  `# Auto Alerts

> Check RCA on AIDA and the vignette on eToll, then get alerts before expiry.

Auto Alerts sends you to the official site for the check. It does not query AIDA or eToll and does not bypass CAPTCHA.

## Check RCA

Start the RCA check and continue on [AIDA](https://www.aida.info.ro/polite-rca).

## Check vignette

Start the vignette check and continue on [eToll / CNAIR](https://portal.etoll.ro/verificare-rovinieta).

## Account

You can check without an account. The garage and alerts need sign-in.

## Frequently asked questions

### Does Auto Alerts check RCA or the vignette automatically?

No. We send you to AIDA for RCA and to eToll for the vignette. The official check happens there, in your own session.

### Where do the expiry alerts come from?

Alerts use the date you confirm after the official check. We do not pull the result from AIDA or eToll automatically.

### Do I need an account to check?

No. You can check without an account. An account is needed for the garage and alerts.
`,
);

writeMd(
  'check/rca.md',
  `# Verificare RCA

Introdu numărul de înmatriculare. Seria de șasiu este opțională la RCA.

Auto Alerts copiază datele și deschide [AIDA](https://www.aida.info.ro/polite-rca). Verificarea oficială, acordul și CAPTCHA se completează acolo.

După ce citești data de expirare pe AIDA, poți confirma data în Auto Alerts dacă ai cont. Alertele folosesc data confirmată de tine.
`,
);

writeMd(
  'check/rovinieta.md',
  `# Verificare rovinietă

Introdu numărul de înmatriculare, seria de șasiu și seria certificatului de înmatriculare.

Auto Alerts copiază datele și deschide [eToll / CNAIR](https://portal.etoll.ro/verificare-rovinieta). Verificarea oficială și CAPTCHA se completează acolo.

După ce citești valabilitatea pe eToll, poți confirma data în Auto Alerts dacă ai cont. Alertele folosesc data confirmată de tine.
`,
);

writeMd(
  'login.md',
  `# Autentificare

Intră în contul Auto Alerts pentru garaj și alerte.

Poți folosi email și parolă. Contul este opțional pentru verificarea RCA sau a rovinietei.
`,
);

writeMd(
  'register.md',
  `# Creează cont

Creează un cont Auto Alerts pentru garaj și alerte de expirare.

Trebuie să accepți termenii și politica de confidențialitate. Emailurile de marketing sunt opționale.
`,
);

const legal = {
  'legal/privacy.md': extractObject('privacyRo'),
  'legal/terms.md': extractObject('termsRo'),
  'legal/cookies.md': extractObject('cookiesRo'),
  'legal/gdpr.md': extractObject('gdprRo'),
};

for (const [file, doc] of Object.entries(legal)) {
  writeMd(file, legalMarkdown(doc));
}

console.log('Wrote llms.txt and markdown pages');
