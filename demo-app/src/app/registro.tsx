import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AppButton, Body, Card, Heading, Label, ScreenFrame, StateMessage } from '../components/ui';
import { GroupRegistrationForm } from '../components/GroupRegistrationForm';
import { auth, firebaseConfigured } from '../lib/firebase';
import { getLinkedGroupId } from '../lib/groupProfile';
import { useEventContent } from '../providers/EventContentProvider';

export default function RegistrationScreen() {
  const status = useEventContent();
  const [user, setUser] = useState<User | null>(null);
  const [linkedGroupId, setLinkedGroupId] = useState<string | null>(null);
  const [isCheckingAccount, setIsCheckingAccount] = useState(firebaseConfigured && auth !== null);
  const [accountError, setAccountError] = useState('');

  useEffect(() => {
    const currentAuth = auth;
    if (currentAuth === null) return;
    return onAuthStateChanged(currentAuth, (currentUser) => {
      const participant = currentUser !== null && !currentUser.isAnonymous ? currentUser : null;
      setUser(participant);
      setLinkedGroupId(null);
      setAccountError('');
      if (participant === null) {
        setIsCheckingAccount(false);
        return;
      }
      setIsCheckingAccount(true);
      void getLinkedGroupId()
        .then((id) => {
          if (currentAuth.currentUser?.uid === participant.uid) setLinkedGroupId(id);
        })
        .catch((error: unknown) => {
          setAccountError(error instanceof Error ? error.message : 'No se pudo consultar la cuenta.');
        })
        .finally(() => setIsCheckingAccount(false));
    });
  }, []);

  return (
    <ScreenFrame status={status.mode} title="Registro">
      <Label tone="lime">REGISTRO DE GRUPOS</Label>
      <Body muted>Solo la persona encargada registra al grupo. El equipo organizador revisará la solicitud.</Body>
      {accountError ? <StateMessage error title="No se pudo consultar la cuenta" message={accountError} /> : null}
      {!firebaseConfigured ? (
        <Card>
          <Heading>Modo demo</Heading>
          <Body muted>Sin Firebase configurado, este formulario no guarda grupos ni permite iniciar sesión.</Body>
          <GroupRegistrationForm />
        </Card>
      ) : isCheckingAccount ? (
        <StateMessage title="Comprobando cuenta" message="Verificando si ya tienes un grupo vinculado." />
      ) : user === null ? (
        <Card>
          <Heading>Accede como participante</Heading>
          <Body muted>Inicia sesión o crea una cuenta antes de registrar un grupo.</Body>
          <AppButton label="Iniciar sesión / crear cuenta" onPress={() => router.push('/perfil')} />
        </Card>
      ) : linkedGroupId !== null ? (
        <Card accent>
          <Heading>Ya tienes un grupo vinculado</Heading>
          <Body muted>La cuenta solo puede registrar o vincularse a un grupo.</Body>
          <AppButton label="Ver estado del grupo" onPress={() => router.push('/perfil')} />
        </Card>
      ) : (
        <Card>
          <Heading>Registrar un grupo</Heading>
          <GroupRegistrationForm />
        </Card>
      )}
    </ScreenFrame>
  );
}
