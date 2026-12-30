import { Link } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { Screen, Subtitle, Title } from '@/components/ui';
import { pageMetadata } from '@/lib/seo';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Pagina nu există | Auto Alerts',
    description: 'Pagina cerută nu există în Auto Alerts.',
    path: '/404',
    index: false,
  });
}


export default function NotFound() {
  return (
    <Screen>
      <Title>Auto Alerts</Title>
      <Subtitle>Pagina nu există. / This page does not exist.</Subtitle>
      <Link href="/">Acasă / Home</Link>
    </Screen>
  );
}
