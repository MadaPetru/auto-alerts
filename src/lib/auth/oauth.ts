import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { getSupabase } from '@/lib/supabase';
import { getAuthRedirectTo } from '@/lib/auth/redirect';

WebBrowser.maybeCompleteAuthSession();

export async function signInWithGoogle() {
  const supabase = getSupabase();
  if (!supabase) throw new Error('GOOGLE_DEMO');
  const redirectTo = getAuthRedirectTo('login');

  if (Platform.OS === 'web') {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) throw error;
    return;
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) throw error;
  if (!data.url) throw new Error('GOOGLE_URL');
  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success' || !result.url) {
    throw new Error('GOOGLE_CANCELLED');
  }
  const url = new URL(result.url);
  const code = url.searchParams.get('code');
  if (!code) throw new Error('GOOGLE_CODE');
  const exchanged = await supabase.auth.exchangeCodeForSession(code);
  if (exchanged.error) throw exchanged.error;
}
