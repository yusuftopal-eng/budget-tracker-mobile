import Ionicons from '@expo/vector-icons/Ionicons';
import type { ColorValue } from 'react-native';
import { Tabs } from 'expo-router/js-tabs';

import type { IconName } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';

const tab = (title: string, icon: IconName) => ({
  title,
  tabBarIcon: ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={icon} size={size} color={String(color)} />
  ),
});

export default function TabLayout() {
  const c = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.textSecondary,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border },
      }}>
      <Tabs.Screen name="index" options={tab('Özet', 'pie-chart-outline')} />
      <Tabs.Screen name="transactions" options={tab('İşlemler', 'list-outline')} />
      <Tabs.Screen name="budgets" options={tab('Bütçeler', 'wallet-outline')} />
      <Tabs.Screen name="settings" options={tab('Ayarlar', 'settings-outline')} />
    </Tabs>
  );
}
