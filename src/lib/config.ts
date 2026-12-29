export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
export const IS_DEMO = !SUPABASE_URL || !SUPABASE_ANON_KEY;
export const APP_SCHEME = 'autoalerts';
export const APP_NAME = 'Auto Alerts';

export const OFFICIAL = {
  rca: 'https://www.aida.info.ro/polite-rca',
  rovinieta: 'https://portal.etoll.ro/verificare-rovinieta',
} as const;

export const ALERT_OFFSETS = [30, 14, 3, 1, 0] as const;
