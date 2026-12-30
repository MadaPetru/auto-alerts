import type { AppLocale } from '@/locales/types';

export type LegalKind = 'privacy' | 'terms' | 'cookies' | 'gdpr';

export type LegalSection = {
  heading: string;
  body: string[];
};

export type LegalDoc = {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
};

const updatedRo = 'Actualizat: 30 decembrie 2026';
const updatedEn = 'Updated: 30 December 2026';

const privacyRo: LegalDoc = {
  title: 'Politica de confidențialitate',
  updated: updatedRo,
  intro:
    'Această politică explică ce date prelucrează Auto Alerts, de ce, cât timp și ce drepturi ai. Serviciul este disponibil la https://auto-alerts.vercel.app.',
  sections: [
    {
      heading: 'Cine prelucrează datele',
      body: [
        'Operatorul serviciului Auto Alerts prelucrează datele necesare pentru cont, garaj și alerte.',
        'Pentru cereri de confidențialitate folosește ecranul Cont din aplicație, inclusiv ștergerea contului, sau pagina GDPR.',
      ],
    },
    {
      heading: 'Ce date colectăm',
      body: [
        'Date de cont: email, nume afișat, limba aleasă și, dacă alegi Google, identificatorul de autentificare.',
        'Date de vehicul pe care le introduci: număr de înmatriculare, VIN, serie talon, poreclă și grupuri.',
        'Date pe care le confirmi după verificarea oficială: data de expirare, asigurător, serie poliță și, opțional, o poză sau un PDF.',
        'Date tehnice necesare: sesiune, preferința de limbă și confirmarea pentru stocarea locală.',
        'Evenimente de deschidere a site-ului oficial, fără rezultatul de pe AIDA sau eToll.',
      ],
    },
    {
      heading: 'De ce le folosim',
      body: [
        'Ca să creezi și să folosești contul.',
        'Ca să păstrăm garajul și să trimitem alerte pe baza datelor confirmate de tine.',
        'Ca să administrăm serviciul, securitatea și cererile tale.',
        'Emailurile de marketing se trimit doar dacă ți-ai dat acordul. Poți retrage acordul din Cont.',
      ],
    },
    {
      heading: 'Temeiul legal',
      body: [
        'Executarea serviciului cerut de tine, pentru cont, garaj și alerte.',
        'Consimțământ, pentru emailurile de marketing și pentru stocarea preferințelor opționale.',
        'Interes legitim, pentru securitate, prevenirea abuzului și funcționarea tehnică minimă.',
      ],
    },
    {
      heading: 'Verificarea oficială',
      body: [
        'Auto Alerts nu interoghează AIDA sau eToll și nu ocolește CAPTCHA.',
        'Când deschizi site-ul oficial, datele introduse acolo sunt prelucrate de BAAR / AIDA sau CNAIR / eToll, după regulile lor.',
      ],
    },
    {
      heading: 'Cui transmitem date',
      body: [
        'Supabase, pentru autentificare și baza de date, în regiunea EU North.',
        'Vercel, pentru găzduirea aplicației web.',
        'Google, doar dacă alegi autentificarea Google.',
        'Furnizorul de email, când alertele sau mesajele sunt activate.',
        'Nu vindem datele personale.',
      ],
    },
    {
      heading: 'Cât timp păstrăm datele',
      body: [
        'Datele de cont și garaj rămân până îți ștergi contul.',
        'Jurnalele tehnice și de trimitere email se păstrează doar cât este necesar pentru funcționare și securitate.',
        'După ștergerea contului, datele asociate sunt șterse sau anonimizate, cu excepția obligațiilor legale.',
      ],
    },
    {
      heading: 'Drepturile tale',
      body: [
        'Ai dreptul de acces, rectificare, ștergere, restricționare, portabilitate și opoziție, plus dreptul de a-ți retrage consimțământul.',
        'Poți depune plângere la ANSPDCP: https://www.dataprotection.ro.',
        'Detalii despre exercitarea drepturilor sunt pe pagina GDPR.',
      ],
    },
  ],
};

const termsRo: LegalDoc = {
  title: 'Termeni și condiții',
  updated: updatedRo,
  intro:
    'Folosind Auto Alerts accepți acești termeni. Dacă nu ești de acord, nu folosi serviciul.',
  sections: [
    {
      heading: 'Ce este serviciul',
      body: [
        'Auto Alerts te ajută să pornești verificarea RCA și a rovinietei și, dacă ai cont, să primești alerte înainte de expirare.',
        'Rezultatul oficial rămâne cel afișat de AIDA / BAAR și CNAIR / eToll.',
      ],
    },
    {
      heading: 'Ce nu face Auto Alerts',
      body: [
        'Nu înlocuiește verificarea oficială.',
        'Nu garantează că un vehicul are RCA sau rovinietă valabilă.',
        'Nu preia automat date de pe site-urile oficiale.',
      ],
    },
    {
      heading: 'Contul tău',
      body: [
        'Ești responsabil pentru datele de autentificare și pentru corectitudinea informațiilor pe care le confirmi.',
        'Alertele folosesc datele confirmate de tine. Dacă data este greșită, alerta poate fi greșită.',
        'Poți șterge contul oricând din ecranul Cont.',
      ],
    },
    {
      heading: 'Folosire permisă',
      body: [
        'Folosește serviciul legal, pentru vehiculele pe care ai dreptul să le urmărești.',
        'Nu încerca să accesezi datele altor utilizatori, să supraîncarci serviciul sau să ocolești măsurile de securitate.',
      ],
    },
    {
      heading: 'Disponibilitate și răspundere',
      body: [
        'Serviciul este oferit așa cum este. Pot exista întreruperi de mentenanță sau erori.',
        'Auto Alerts nu răspunde pentru amenzi, sancțiuni sau alte urmări dacă un document a expirat, dacă nu ai verificat pe site-ul oficial sau dacă data confirmată este inexactă.',
        'Rămâi obligat să verifici RCA și rovinieta pe sursele oficiale.',
      ],
    },
    {
      heading: 'Legea aplicabilă',
      body: [
        'Acești termeni sunt guvernați de legea română.',
        'Pentru consumatori rămân aplicabile drepturile obligatorii din legislația de protecție a consumatorilor.',
      ],
    },
  ],
};

const cookiesRo: LegalDoc = {
  title: 'Politica de cookie-uri',
  updated: updatedRo,
  intro:
    'Auto Alerts folosește stocare locală necesară pentru ca aplicația să funcționeze. Nu folosim cookie-uri de publicitate și nu vindem date pentru reclame.',
  sections: [
    {
      heading: 'Ce folosim',
      body: [
        'Sesiunea de autentificare, ca să rămâi conectat.',
        'Limba aleasă, română sau engleză.',
        'Confirmarea că ai văzut informarea despre stocarea locală.',
        'Pe web, aceste informații pot fi păstrate în local storage sau în mecanisme echivalente ale browserului.',
      ],
    },
    {
      heading: 'Ce nu folosim',
      body: [
        'Nu folosim cookie-uri de marketing, profilare publicitară sau tracking de la terți pentru reclame.',
        'Nu încărcăm pixeli publicitari.',
      ],
    },
    {
      heading: 'Cum controlezi stocarea',
      body: [
        'Poți șterge datele site-ului din setările browserului. Atunci va trebui să te autentifici din nou și să alegi limba.',
        'Stocarea de sesiune și limbă este necesară pentru funcțiile cerute de tine.',
      ],
    },
  ],
};

const gdprRo: LegalDoc = {
  title: 'Drepturile tale GDPR',
  updated: updatedRo,
  intro:
    'Dacă te afli în SEE, Regulamentul general privind protecția datelor îți oferă drepturi asupra datelor personale prelucrate de Auto Alerts.',
  sections: [
    {
      heading: 'Drepturile pe care le ai',
      body: [
        'Acces: poți cere o copie a datelor tale.',
        'Rectificare: poți corecta datele inexacte din cont și garaj.',
        'Ștergere: poți șterge contul din ecranul Cont. Ștergerea elimină garajul și datele asociate.',
        'Restricționare și opoziție: poți cere limitarea sau oprirea anumitor prelucrări, în condițiile legii.',
        'Portabilitate: poți cere datele pe care ni le-ai furnizat, într-un format utilizabil.',
        'Retragerea consimțământului: poți opri emailurile de marketing din Cont, fără să afectezi alertele de expirare.',
      ],
    },
    {
      heading: 'Cum îți exerciți drepturile',
      body: [
        'Ștergerea contului este disponibilă direct în aplicație, la Cont.',
        'Din Cont poți opri emailurile de marketing și poți descărca o copie a datelor tale.',
        'Pentru alte cereri de acces, rectificare sau portabilitate, folosește datele din contul tău și pagina de confidențialitate.',
        'Răspundem în termenele prevăzute de GDPR, de regulă în cel mult o lună.',
      ],
    },
    {
      heading: 'Plângere',
      body: [
        'Dacă consideri că datele tale nu sunt prelucrate legal, poți contacta Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal.',
        'Site: https://www.dataprotection.ro',
      ],
    },
  ],
};

const privacyEn: LegalDoc = {
  title: 'Privacy policy',
  updated: updatedEn,
  intro:
    'This policy explains what data Auto Alerts processes, why, for how long, and what rights you have. The service is available at https://auto-alerts.vercel.app.',
  sections: [
    {
      heading: 'Who processes the data',
      body: [
        'The Auto Alerts service operator processes the data needed for accounts, the garage, and alerts.',
        'For privacy requests, use the Account screen, including account deletion, or the GDPR page.',
      ],
    },
    {
      heading: 'What we collect',
      body: [
        'Account data: email, display name, selected language, and a Google sign-in identifier if you choose Google.',
        'Vehicle data you enter: registration number, VIN, certificate series, nickname, and groups.',
        'Data you confirm after the official check: expiry date, insurer, policy series, and optionally a photo or PDF.',
        'Necessary technical data: session, language preference, and the local-storage notice confirmation.',
        'Official-site open events, without the result shown on AIDA or eToll.',
      ],
    },
    {
      heading: 'Why we use it',
      body: [
        'To create and run your account.',
        'To keep the garage and send alerts based on dates you confirm.',
        'To operate the service, keep it secure, and handle your requests.',
        'Marketing emails are sent only if you opted in. You can withdraw that consent from Account.',
      ],
    },
    {
      heading: 'Legal bases',
      body: [
        'Performance of the service you request, for the account, garage, and alerts.',
        'Consent, for marketing emails and optional preference storage.',
        'Legitimate interest, for security, abuse prevention, and minimum technical operation.',
      ],
    },
    {
      heading: 'The official check',
      body: [
        'Auto Alerts does not query AIDA or eToll and does not bypass CAPTCHA.',
        'When you open the official site, the data entered there is processed by BAAR / AIDA or CNAIR / eToll under their own rules.',
      ],
    },
    {
      heading: 'Who receives data',
      body: [
        'Supabase, for authentication and the database, in the EU North region.',
        'Vercel, for hosting the web app.',
        'Google, only if you choose Google sign-in.',
        'The email provider, when alerts or messages are enabled.',
        'We do not sell personal data.',
      ],
    },
    {
      heading: 'How long we keep data',
      body: [
        'Account and garage data stay until you delete the account.',
        'Technical and email-send logs are kept only as long as needed for operation and security.',
        'After account deletion, related data is deleted or anonymised, except where the law requires otherwise.',
      ],
    },
    {
      heading: 'Your rights',
      body: [
        'You have the rights of access, rectification, erasure, restriction, portability, and objection, plus the right to withdraw consent.',
        'You may lodge a complaint with ANSPDCP: https://www.dataprotection.ro.',
        'Details on exercising these rights are on the GDPR page.',
      ],
    },
  ],
};

const termsEn: LegalDoc = {
  title: 'Terms and conditions',
  updated: updatedEn,
  intro: 'By using Auto Alerts you accept these terms. If you do not agree, do not use the service.',
  sections: [
    {
      heading: 'What the service is',
      body: [
        'Auto Alerts helps you start an RCA or vignette check and, if you have an account, receive alerts before expiry.',
        'The official result remains the one shown by AIDA / BAAR and CNAIR / eToll.',
      ],
    },
    {
      heading: 'What Auto Alerts does not do',
      body: [
        'It does not replace the official check.',
        'It does not guarantee that a vehicle has valid RCA or vignette cover.',
        'It does not automatically extract data from the official websites.',
      ],
    },
    {
      heading: 'Your account',
      body: [
        'You are responsible for your sign-in details and for the accuracy of the information you confirm.',
        'Alerts use the dates you confirm. If a date is wrong, the alert may be wrong.',
        'You can delete the account at any time from the Account screen.',
      ],
    },
    {
      heading: 'Allowed use',
      body: [
        'Use the service lawfully, for vehicles you are entitled to monitor.',
        'Do not try to access another user’s data, overload the service, or bypass security measures.',
      ],
    },
    {
      heading: 'Availability and liability',
      body: [
        'The service is provided as is. Maintenance interruptions or errors may occur.',
        'Auto Alerts is not liable for fines or other consequences if a document expired, if you did not check the official site, or if the confirmed date is inaccurate.',
        'You remain responsible for checking RCA and the vignette on the official sources.',
      ],
    },
    {
      heading: 'Governing law',
      body: [
        'These terms are governed by Romanian law.',
        'Mandatory consumer rights remain applicable.',
      ],
    },
  ],
};

const cookiesEn: LegalDoc = {
  title: 'Cookie policy',
  updated: updatedEn,
  intro:
    'Auto Alerts uses necessary local storage so the app can work. We do not use advertising cookies and we do not sell data for ads.',
  sections: [
    {
      heading: 'What we use',
      body: [
        'The sign-in session, so you stay logged in.',
        'The selected language, Romanian or English.',
        'Confirmation that you saw the local-storage notice.',
        'On the web, this information may be kept in local storage or an equivalent browser mechanism.',
      ],
    },
    {
      heading: 'What we do not use',
      body: [
        'We do not use marketing cookies, advertising profiling, or third-party ad tracking.',
        'We do not load advertising pixels.',
      ],
    },
    {
      heading: 'How you can control storage',
      body: [
        'You can clear site data in the browser settings. You will then need to sign in again and choose the language.',
        'Session and language storage is necessary for the features you request.',
      ],
    },
  ],
};

const gdprEn: LegalDoc = {
  title: 'Your GDPR rights',
  updated: updatedEn,
  intro:
    'If you are in the EEA, the General Data Protection Regulation gives you rights over personal data processed by Auto Alerts.',
  sections: [
    {
      heading: 'Your rights',
      body: [
        'Access: you can request a copy of your data.',
        'Rectification: you can correct inaccurate account and garage data.',
        'Erasure: you can delete the account from the Account screen. Deletion removes the garage and related data.',
        'Restriction and objection: you can ask us to limit or stop certain processing, where the law allows.',
        'Portability: you can request the data you provided, in a usable format.',
        'Withdrawing consent: you can stop marketing emails from Account without affecting expiry alerts.',
      ],
    },
    {
      heading: 'How to exercise them',
      body: [
        'Account deletion is available in the app, on Account.',
        'From Account you can stop marketing emails and download a copy of your data.',
        'For other access, rectification, or portability requests, use your account details and the privacy page.',
        'We respond within the GDPR timelines, usually within one month.',
      ],
    },
    {
      heading: 'Complaint',
      body: [
        'If you believe your data is not processed lawfully, you can contact the Romanian data protection authority, ANSPDCP.',
        'Website: https://www.dataprotection.ro',
      ],
    },
  ],
};

const docs: Record<AppLocale, Record<LegalKind, LegalDoc>> = {
  ro: { privacy: privacyRo, terms: termsRo, cookies: cookiesRo, gdpr: gdprRo },
  en: { privacy: privacyEn, terms: termsEn, cookies: cookiesEn, gdpr: gdprEn },
};

export function getLegalDoc(locale: AppLocale, kind: LegalKind) {
  return docs[locale][kind];
}
