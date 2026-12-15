import { Tabs } from 'expo-router';
import { theme } from '../../theme';

export default function MainTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarIcon: () => null,
        tabBarActiveTintColor: theme.colors.lime,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarStyle: {
          minHeight: 58,
          paddingTop: theme.spacing.s,
          paddingBottom: theme.spacing.s,
          borderTopColor: theme.colors.border,
          backgroundColor: theme.colors.elevated,
        },
        tabBarLabelStyle: {
          fontFamily: theme.typography.body,
          fontSize: 11,
        },
      }}
    >
      <Tabs.Screen name="agenda" options={{ title: 'Agenda' }} />
      <Tabs.Screen name="retos" options={{ title: 'Retos' }} />
      <Tabs.Screen name="mapa" options={{ title: 'Mapa' }} />
      <Tabs.Screen name="anuncios" options={{ title: 'Anuncios' }} />
      <Tabs.Screen name="aliados" options={{ title: 'Aliados' }} />
    </Tabs>
  );
}
