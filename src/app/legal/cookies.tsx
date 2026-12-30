import type { Metadata } from 'expo-router/server';
import { LegalDocument } from '@/components/LegalDocument';
import { pageMetadata } from '@/lib/seo';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Politica de cookie-uri | Auto Alerts',
    description: 'Auto Alerts folosește doar stocare locală necesară. Fără cookie-uri de publicitate.',
    path: '/legal/cookies',
  });
}

export default function CookiesScreen() {
  return <LegalDocument kind="cookies" />;
}
