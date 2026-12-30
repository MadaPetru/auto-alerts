import { Ionicons } from '@expo/vector-icons';

export type IconName =
  | 'search-outline'
  | 'car-outline'
  | 'notifications-outline'
  | 'person-outline'
  | 'stats-chart-outline'
  | 'shield-checkmark-outline'
  | 'car-sport-outline';

export function Icon({
  name,
  size = 24,
  color,
}: {
  name: IconName;
  size?: number;
  color: string;
}) {
  return <Ionicons name={name} size={size} color={color} />;
}
