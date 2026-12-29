import type { AppLocale } from '@/locales/types';

export function todayIso(timeZone = 'Europe/Bucharest') {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function parseIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function daysUntil(expiresOn: string, today = todayIso()) {
  const start = parseIsoDate(today);
  const end = parseIsoDate(expiresOn);
  if (!start || !end) return null;
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

export function formatDate(iso: string, locale: AppLocale) {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  return date.toLocaleDateString(locale === 'ro' ? 'ro-RO' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export type DocTone = 'valid' | 'soon' | 'expired' | 'unknown';

export function documentTone(expiresOn?: string | null): DocTone {
  if (!expiresOn) return 'unknown';
  const days = daysUntil(expiresOn);
  if (days == null) return 'unknown';
  if (days < 0) return 'expired';
  if (days <= 30) return 'soon';
  return 'valid';
}
