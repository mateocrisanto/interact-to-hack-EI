import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { EventContentProvider } from '../providers/EventContentProvider';
import { theme } from '../theme';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    NextSphere: require('../../assets/fonts/NextSphere-ExtraBold.otf'),
  });

  if (fontError) throw fontError;
  if (!fontsLoaded) return null;

  return (
    <EventContentProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="registro" />
        <Stack.Screen name="admin" />
        <Stack.Screen name="mentor" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="perfil" />
      </Stack>
    </EventContentProvider>
  );
}
