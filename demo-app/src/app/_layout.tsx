import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EventContentProvider } from '../providers/EventContentProvider';
import { NoobyMascot } from '../components/NoobyMascot';
import { theme } from '../theme';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    NextSphereBold: require('../../assets/fonts/NextSphere-Bold.otf'),
    NextSphereRegular: require('../../assets/fonts/NextSphere-Regular.otf'),
    GroupeRegular: require('../../assets/fonts/Groupe-Regular.otf'),
    GroupeMedium: require('../../assets/fonts/Groupe-Medium.otf'),
  });

  if (fontError) throw fontError;
  if (!fontsLoaded) {
    return (
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background }}>
        <NoobyMascot size={96} variant="loading" />
      </SafeAreaView>
    );
  }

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
