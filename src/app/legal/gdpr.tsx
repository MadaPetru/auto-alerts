import type { Metadata } from 'expo-router/server';
import { LegalDocument } from '@/components/LegalDocument';
import { pageMetadata } from '@/lib/seo';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Drepturi GDPR | Auto Alerts',
    description: 'Cum îți exerciți drepturile GDPR în Auto Alerts, inclusiv ștergerea contului.',
    path: '/legal/gdpr',
  });
}

export default function GdprScreen() {
  return <LegalDocument kind="gdpr" />;
}
