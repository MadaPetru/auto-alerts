import type { Metadata } from 'expo-router/server';
import { LegalDocument } from '@/components/LegalDocument';
import { pageMetadata } from '@/lib/seo';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Politica de confidențialitate | Auto Alerts',
    description: 'Cum prelucrează Auto Alerts datele de cont, garaj și alerte, conform GDPR.',
    path: '/legal/privacy',
  });
}

export default function PrivacyScreen() {
  return <LegalDocument kind="privacy" />;
}
