import { Image, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton, Body, Label } from '../components/ui';
import { theme } from '../theme';

export default function SplashScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <Image
          accessibilityLabel="Logo original de Interact2Hack"
          resizeMode="contain"
          source={require('../../assets/brand/logo-i2h-v2.png')}
          style={styles.logo}
        />
        <Text style={styles.title}>INTERACT2HACK</Text>
        <Text style={styles.date}>19 · 20 · 21 FEB 2027</Text>
        <Body muted>Campus Cumbayá · Universidad San Francisco de Quito</Body>
        <Label tone="lime">NOOBY · ASSET ORIGINAL PENDIENTE</Label>
        <Body muted>Esta demo no sustituye ni redibuja la mascota del cliente.</Body>
        <AppButton label="Acceso de participantes" onPress={() => router.push('/perfil')} />
        <AppButton
          label="Registrar un grupo"
          onPress={() => router.push('/registro')}
          variant="secondary"
        />
        <AppButton
          label="Acceso de administración"
          onPress={() => router.push('/admin' as Href)}
          variant="secondary"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.l,
    padding: theme.spacing.xl,
  },
  logo: {
    width: '90%',
    maxWidth: 360,
    height: 128,
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.typography.display,
    fontSize: 34,
    lineHeight: 40,
    textAlign: 'center',
  },
  date: {
    color: theme.colors.lime,
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 1.5,
  },
});
