import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import QRCode from 'react-native-qrcode-svg';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton, Body, Card, Heading, Label, ScreenFrame } from '../components/ui';
import { GroupRegistrationForm } from '../components/GroupRegistrationForm';
import { useEventContent } from '../providers/EventContentProvider';
import { theme } from '../theme';

export default function RegistrationScreen() {
  const status = useEventContent();
  const configuredUrl = process.env.EXPO_PUBLIC_REGISTRATION_URL?.trim();
  const registrationUrl = configuredUrl || Linking.createURL('registro');

  return (
    <ScreenFrame status={status.mode} title="Registro">
      <Label tone="lime">ACCESO ABIERTO · ENLACE O QR</Label>
      <Body muted>
        Los grupos se forman fuera de la app. Su encargado registra el grupo y los nombres de sus integrantes.
      </Body>
      <Card>
        <Heading>Comparte el registro</Heading>
        <Body muted>Escanea este código para abrir el formulario en otro dispositivo.</Body>
        <View accessibilityLabel="Código QR de acceso al registro" style={styles.qrContainer}>
          <QRCode value={registrationUrl} size={180} backgroundColor="#FFFFFF" color="#050307" />
        </View>
        <Text selectable style={styles.url}>{registrationUrl}</Text>
      </Card>
      <Card>
        <Heading>Registrar un grupo</Heading>
        <GroupRegistrationForm />
      </Card>
      <AppButton label="Continuar a la agenda" onPress={() => router.replace('/(tabs)/agenda')} variant="secondary" />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  qrContainer: {
    alignSelf: 'center',
    padding: theme.spacing.m,
    borderRadius: theme.radius.control,
    backgroundColor: '#FFFFFF',
  },
  url: {
    color: theme.colors.text,
    fontSize: 13,
    textAlign: 'center',
  },
});
