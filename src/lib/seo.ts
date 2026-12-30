import type { Metadata } from 'expo-router/server';

export const SITE_URL = 'https://auto-alerts.vercel.app';
export const SITE_NAME = 'Auto Alerts';

const DEFAULT_DESCRIPTION =
  'Verifică RCA pe AIDA și rovinieta pe eToll, apoi primește alerte înainte de expirare. Check Romanian RCA and vignette status, then get expiry alerts.';

export function pageMetadata(input: {
  title: string;
  description?: string;
  path: string;
  index?: boolean;
}): Metadata {
  const description = input.description ?? DEFAULT_DESCRIPTION;
  const url = `${SITE_URL}${input.path === '/' ? '' : input.path}`;
  const index = input.index !== false;

  return {
    title: input.title,
    description,
    applicationName: SITE_NAME,
    keywords: [
      'Auto Alerts',
      'RCA',
      'rovinieta',
      'vignette',
      'AIDA',
      'eToll',
      'alerte expirare',
      'asigurare RCA',
      'Romania',
    ],
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    alternates: { canonical: url || SITE_URL },
    openGraph: {
      title: input.title,
      description,
      url: url || SITE_URL,
      siteName: SITE_NAME,
      locale: 'ro_RO',
      type: 'website',
      images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: 'Auto Alerts' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description,
      images: [`${SITE_URL}/og.png`],
    },
  };
}
