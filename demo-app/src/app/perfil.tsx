import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { StyleSheet, View } from 'react-native';
import { AppButton, Body, Card, Field, Heading, Label, ScreenFrame, StateMessage } from '../components/ui';
import {
  getLinkedGroupId,
  loadGroupProfile,
  watchGroupProfile,
  type GroupProfileData,
} from '../lib/groupProfile';
import { auth, firebaseConfigured } from '../lib/firebase';
import { useEventContent } from '../providers/EventContentProvider';
import { theme } from '../theme';

type AuthMode = 'signIn' | 'createAccount';

export default function ProfileScreen() {
  const status = useEventContent();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!firebaseConfigured || auth === null);
  const [authMode, setAuthMode] = useState<AuthMode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [groupId, setGroupId] = useState('');
  const [linkedGroupId, setLinkedGroupId] = useState<string | null>(null);
  const [profile, setProfile] = useState<GroupProfileData | null>(null);
  const [isAuthBusy, setIsAuthBusy] = useState(false);
  const [isLinking, setIsLinking] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const currentAuth = auth;
    if (currentAuth === null) return;

    let active = true;
    const unsubscribe = onAuthStateChanged(currentAuth, (currentUser) => {
      if (!active) return;
      const participant = currentUser !== null && !currentUser.isAnonymous ? currentUser : null;
      setUser(participant);
      setLinkedGroupId(null);
      setProfile(null);
      setError('');
      if (participant === null) {
        setAuthReady(true);
        return;
      }

      setAuthReady(false);
      void getLinkedGroupId()
        .then((id) => {
          if (!active || currentAuth.currentUser?.uid !== participant.uid) return;
          setLinkedGroupId(id);
          setAuthReady(true);
        })
        .catch((lookupError: unknown) => {
          if (!active || currentAuth.currentUser?.uid !== participant.uid) return;
          setError(errorMessage(lookupError));
          setAuthReady(true);
        });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (user === null || linkedGroupId === null) return;
    return watchGroupProfile(
      linkedGroupId,
      (nextProfile) => {
        setProfile(nextProfile);
        setError('');
      },
      (watchError) => {
        setProfile(null);
        setError(watchError.message);
      },
    );
  }, [linkedGroupId, user]);

  async function submitAuth() {
    if (auth === null) {
      setError('Firebase Authentication no está disponible.');
      return;
    }
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Escribe tu correo y contraseña.');
      return;
    }
    if (authMode === 'createAccount' && password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setIsAuthBusy(true);
    setError('');
    try {
      if (authMode === 'createAccount') {
        await createUserWithEmailAndPassword(auth, cleanEmail, password);
      } else {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
      }
      setPassword('');
    } catch (authError) {
      setError(authErrorMessage(authError));
    } finally {
      setIsAuthBusy(false);
    }
  }

  async function linkGroup() {
    setIsLinking(true);
    setError('');
    try {
      const nextProfile = await loadGroupProfile(groupId);
      setProfile(nextProfile);
      setLinkedGroupId(nextProfile.id);
      setGroupId('');
    } catch (linkError) {
      setError(errorMessage(linkError));
    } finally {
      setIsLinking(false);
    }
  }

  async function leaveAccount() {
    if (auth === null) return;
    setError('');
    try {
      await signOut(auth);
    } catch (signOutError) {
      setError(errorMessage(signOutError));
    }
  }

  const isLoggedIn = user !== null;

  return (
    <ScreenFrame showProfile={false} status={status.mode} title="Perfil">
      <Label tone="lime">ACCESO DE PARTICIPANTES</Label>
      {!firebaseConfigured ? (
        <StateMessage
          title="Inicio de sesión no disponible"
          message="Conecta Firebase para crear una cuenta o iniciar sesión."
        />
      ) : !authReady ? (
        <StateMessage title="Comprobando cuenta" message="Cargando tu perfil y el estado del grupo." />
      ) : !isLoggedIn ? (
        <Card>
          <Heading>{authMode === 'signIn' ? 'Iniciar sesión' : 'Crear cuenta de participante'}</Heading>
          <Body muted>
            Usa tu correo y contraseña. Después podrás registrar un grupo o vincularte a uno existente con su identificador.
          </Body>
          <Field
            keyboardType="email-address"
            label="Correo electrónico"
            onChangeText={setEmail}
            placeholder="nombre@correo.com"
            value={email}
          />
          <Field
            label="Contraseña"
            onChangeText={setPassword}
            placeholder="Contraseña"
            secureTextEntry
            value={password}
          />
          {error ? <StateMessage error title="No se pudo acceder" message={error} /> : null}
          <AppButton
            disabled={isAuthBusy}
            label={
              isAuthBusy
                ? 'Procesando…'
                : authMode === 'signIn'
                  ? 'Iniciar sesión'
                  : 'Crear cuenta'
            }
            onPress={() => void submitAuth()}
          />
          <AppButton
            disabled={isAuthBusy}
            label={authMode === 'signIn' ? 'Crear una cuenta nueva' : 'Ya tengo una cuenta'}
            onPress={() => {
              setAuthMode((mode) => (mode === 'signIn' ? 'createAccount' : 'signIn'));
              setError('');
            }}
            variant="secondary"
          />
        </Card>
      ) : linkedGroupId === null ? (
        <Card>
          <Heading>Vincular tu grupo</Heading>
          <Body muted>
            Ingresa el identificador que recibió la persona encargada al registrar el grupo. La cuenta quedará vinculada a un solo grupo.
          </Body>
          <Field
            label="Identificador del grupo"
            onChangeText={setGroupId}
            placeholder="Código del grupo"
            value={groupId}
          />
          {error ? <StateMessage error title="No se pudo vincular" message={error} /> : null}
          <AppButton
            disabled={isLinking || !groupId.trim()}
            label={isLinking ? 'Vinculando…' : 'Vincular grupo'}
            onPress={() => void linkGroup()}
          />
          <AppButton
            label="Registrar un grupo nuevo"
            onPress={() => router.push('/registro')}
            variant="secondary"
          />
          <AppButton label="Cerrar sesión" onPress={() => void leaveAccount()} variant="secondary" />
        </Card>
      ) : profile === null ? (
        <>
          <StateMessage
            error={Boolean(error)}
            title={error ? 'No se pudo cargar el grupo' : 'Cargando perfil'}
            message={error || 'Consultando el estado del grupo en tiempo real.'}
          />
          <Card>
            <Body muted>Identificador vinculado: {linkedGroupId}</Body>
            <AppButton label="Cerrar sesión" onPress={() => void leaveAccount()} variant="secondary" />
          </Card>
        </>
      ) : (
        <Card accent={profile.status === 'verified'}>
          <Label tone={profile.status === 'rejected' ? 'error' : 'lime'}>
            {profile.status === 'pending'
              ? 'PENDIENTE DE VERIFICACIÓN'
              : profile.status === 'verified'
                ? 'GRUPO VERIFICADO'
                : 'REGISTRO RECHAZADO'}
          </Label>
          {profile.status === 'rejected' ? (
            <Body>
              La organización rechazó el registro y ocultó sus datos personales. Si necesitas ayuda, contacta al equipo organizador.
            </Body>
          ) : (
            <>
              <Heading>{profile.groupName}</Heading>
              <Body>Persona encargada: {profile.leaderName}</Body>
              <Heading>Integrantes</Heading>
              <View style={styles.members}>
                {profile.memberNames.map((name, index) => (
                  <Body key={`${index}-${name}`}>{name}</Body>
                ))}
              </View>
              <Body muted>
                {profile.status === 'pending'
                  ? 'El encargado recibirá aquí una actualización cuando el equipo organizador revise el registro.'
                  : 'El registro fue aprobado por el equipo organizador.'}
              </Body>
            </>
          )}
          <Body muted>Identificador del grupo: {profile.id}</Body>
          {error ? <StateMessage error title="Aviso" message={error} /> : null}
          <AppButton label="Cerrar sesión" onPress={() => void leaveAccount()} variant="secondary" />
        </Card>
      )}
      <AppButton label="Volver a la agenda" onPress={() => router.replace('/(tabs)/agenda')} />
      <AppButton label="Volver a la portada" onPress={() => router.replace('/')} variant="secondary" />
    </ScreenFrame>
  );
}

function authErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
      ? error.code
      : '';
  if (code === 'auth/email-already-in-use') return 'Ese correo ya tiene una cuenta. Inicia sesión.';
  if (code === 'auth/invalid-email') return 'El formato del correo electrónico no es válido.';
  if (code === 'auth/weak-password') return 'La contraseña debe tener al menos 6 caracteres.';
  if (code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password') {
    return 'El correo o la contraseña no coinciden.';
  }
  return errorMessage(error);
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
}

const styles = StyleSheet.create({
  members: {
    gap: theme.spacing.xs,
  },
});
