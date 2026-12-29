import { IS_DEMO } from '@/lib/config';
import { demoApi } from '@/lib/api/demo-db';
import { supabaseApi } from '@/lib/api/supabase-db';

export const api = IS_DEMO ? demoApi : supabaseApi;
