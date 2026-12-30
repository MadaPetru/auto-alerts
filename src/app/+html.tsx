import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';
import { SITE_URL } from '@/lib/seo';

const baseCss = `
html, body, #root {
  height: 100%;
  background-color: #F3F6F8;
  font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;
}
#root {
  display: flex;
  flex: 1;
}
`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'Auto Alerts',
      url: SITE_URL,
      logo: `${SITE_URL}/apple-touch-icon.png`,
    },
    {
      '@type': 'WebSite',
      name: 'Auto Alerts',
      url: SITE_URL,
      inLanguage: ['ro', 'en'],
      description:
        'Verifică RCA pe AIDA și rovinieta pe eToll, apoi primește alerte înainte de expirare.',
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Auto Alerts',
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Web, iOS, Android',
      url: SITE_URL,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'RON' },
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Auto Alerts verifică automat RCA sau rovinieta?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Nu. Auto Alerts te trimite pe AIDA pentru RCA și pe eToll pentru rovinietă. Verificarea oficială se face acolo, în sesiunea ta.',
          },
        },
        {
          '@type': 'Question',
          name: 'De unde vin alertele de expirare?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Alertele folosesc data de expirare pe care o confirmi după verificarea oficială. Auto Alerts nu preia automat rezultatul de pe AIDA sau eToll.',
          },
        },
        {
          '@type': 'Question',
          name: 'Am nevoie de cont ca să verific?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Nu. Poți verifica fără cont. Contul este necesar pentru garaj și alerte.',
          },
        },
      ],
    },
  ],
};

export default function Root({ children }: PropsWithChildren) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();

  return (
    <html lang="ro" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="theme-color" content="#0C4A5C" />
        <meta name="application-name" content="Auto Alerts" />
        <link rel="icon" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="preconnect" href="https://tdqahcpicwjddzwyupkq.supabase.co" />
        <link rel="preload" href="/header-icon.png" as="image" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM information" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: baseCss }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
