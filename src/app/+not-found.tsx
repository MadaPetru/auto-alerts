import { Link } from 'expo-router';
import { Screen, Subtitle, Title } from '@/components/ui';

export default function NotFound() {
  return (
    <Screen>
      <Title>Auto Alerts</Title>
      <Subtitle>Pagina nu există. / This page does not exist.</Subtitle>
      <Link href="/">Acasă / Home</Link>
    </Screen>
  );
}
