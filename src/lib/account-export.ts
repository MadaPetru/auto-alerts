import { Platform, Share } from 'react-native';
import { api } from '@/lib/api';

export async function exportAccountData() {
  const session = await api.getSession();
  if (!session) throw new Error('AUTH');
  const garage = await api.listGarage();
  const payload = {
    exportedAt: new Date().toISOString(),
    account: {
      email: session.email,
      displayName: session.displayName,
      locale: session.locale,
      marketingOptIn: session.marketingOptIn,
    },
    garage,
  };
  const json = JSON.stringify(payload, null, 2);

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'auto-alerts-date.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    return;
  }

  await Share.share({ message: json, title: 'Auto Alerts' });
}
