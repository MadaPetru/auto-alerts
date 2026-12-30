import type { Metadata } from 'expo-router/server';
import { LegalDocument } from '@/components/LegalDocument';
import { pageMetadata } from '@/lib/seo';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Termeni și condiții | Auto Alerts',
    description: 'Termenii de folosire Auto Alerts pentru verificarea RCA și a rovinietei.',
    path: '/legal/terms',
  });
}

export default function TermsScreen() {
  return <LegalDocument kind="terms" />;
}
