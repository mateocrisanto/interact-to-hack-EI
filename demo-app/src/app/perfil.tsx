import { router } from 'expo-router';
import { AppButton, Body, Card, Heading, ScreenFrame } from '../components/ui';
import { useEventContent } from '../providers/EventContentProvider';

export default function ProfileScreen() {
  const status = useEventContent();

  return (
    <ScreenFrame showProfile={false} status={status.mode} title="Perfil">
      <Card>
        <Heading>Perfil de demostración</Heading>
        <Body muted>No se muestran datos personales ni un QR: el cliente aún debe confirmar esos requisitos.</Body>
      </Card>
      <AppButton label="Volver a la agenda" onPress={() => router.replace('/(tabs)/agenda')} />
      <AppButton label="Volver a la portada" onPress={() => router.replace('/')} variant="secondary" />
    </ScreenFrame>
  );
}
