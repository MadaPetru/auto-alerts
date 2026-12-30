const STORAGE_KEY = 'autoalerts.google';

export function consumePendingGoogle() {
  if (typeof window === 'undefined') return false;
  try {
    const pending = window.localStorage.getItem(STORAGE_KEY) === '1';
    if (pending) window.localStorage.removeItem(STORAGE_KEY);
    return pending;
  } catch {
    return false;
  }
}
