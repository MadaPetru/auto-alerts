import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Profile } from '@/lib/types';

const STORAGE_KEY = 'autoalerts.marketing';

export async function rememberMarketingChoice(marketingOptIn: boolean) {
  await AsyncStorage.setItem(STORAGE_KEY, marketingOptIn ? '1' : '0');
}

export async function applyPendingMarketing(profile: Profile | null): Promise<Profile | null> {
  if (!profile) return profile;
  const pending = await AsyncStorage.getItem(STORAGE_KEY);
  if (pending !== '0' && pending !== '1') return profile;
  await AsyncStorage.removeItem(STORAGE_KEY);
  const wanted = pending === '1';
  if (profile.marketingOptIn === wanted) return profile;
  const { api } = await import('@/lib/api');
  await api.updateMarketingOptIn(wanted);
  return { ...profile, marketingOptIn: wanted };
}
