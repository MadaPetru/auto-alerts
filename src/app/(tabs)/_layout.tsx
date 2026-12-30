import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';
import { useLocale } from '@/contexts/LocaleContext';
import { colors } from '@/lib/theme';

export default function TabsLayout() {
  const { t } = useLocale();
  const { can } = useAuth();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.inkFaint,
        tabBarLabelStyle: { fontWeight: '700', fontSize: 11 },
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.line,
          height: 64,
          paddingTop: 6,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav.check'),
          tabBarIcon: ({ color, size }) => <Ionicons name="search-outline" color={String(color)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="garage"
        options={{
          title: t('nav.garage'),
          tabBarIcon: ({ color, size }) => <Ionicons name="car-outline" color={String(color)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: t('nav.alerts'),
          tabBarIcon: ({ color, size }) => <Ionicons name="notifications-outline" color={String(color)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: t('nav.account'),
          tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={String(color)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="admin"
        options={{
          title: t('nav.admin'),
          href: can('admin.panel') ? undefined : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart-outline" color={String(color)} size={size} />,
        }}
      />
    </Tabs>
  );
}
