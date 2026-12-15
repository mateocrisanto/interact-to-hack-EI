import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { getDoc, doc } from 'firebase/firestore';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { AppButton, Body, Card, Field, Heading, Label, ScreenFrame, StateMessage } from '../components/ui';
import { AdminContentEditor } from '../components/AdminContentEditor';
import { auth, firebaseConfigured, firestore } from '../lib/firebase';
import {
  emptyEventContent,
  initializeEventDocument,
  saveEventSection,
} from '../lib/adminContent';
import type { Activity, Announcement, Challenge } from '../lib/content';
import { useEventContent, useUpdateDemoContent } from '../providers/EventContentProvider';
import { theme } from '../theme';

type AccessState = 'signed-out' | 'checking' | 'admin' | 'denied';

export default function AdminScreen() {
  const status = useEventContent();
  const updateDemoContent = useUpdateDemoContent();
  const [access, setAccess] = useState<AccessState>(firebaseConfigured ? 'checking' : 'signed-out');
  const [user, setUser] = useState<User | null>(null);
  const [demoEditorOpen, setDemoEditorOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isInitializing, setIsInitializing] = useState(false);

  useEffect(() => {
    const currentAuth = auth;
    const database = firestore;
    if (!firebaseConfigured || currentAuth === null || database === null) return undefined;

    let active = true;
    const unsubscribe = onAuthStateChanged(currentAuth, (currentUser) => {
      if (!active) return;
      setUser(currentUser);
      setAuthError('');
      if (currentUser === null) {
        setAccess('signed-out');
        return;
      }

      setAccess('checking');
      void getDoc(doc(database, 'admins', currentUser.uid))
        .then((snapshot) => {
          if (active) setAccess(snapshot.exists() ? 'admin' : 'denied');
        })
        .catch((error: unknown) => {
          if (!active) return;
          setAccess('denied');
          setAuthError(errorMessage(error));
        });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  async function logIn() {
    if (auth === null) {
      setAuthError('Firebase Authentication no está configurado.');
      return;
    }
    if (!email.trim() || !password) {
      setAuthError('Escribe el correo y la contraseña de administración.');
      return;
    }

    setAuthError('');
    setAccess('checking');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      setAccess('signed-out');
      setAuthError(errorMessage(error));
    }
  }

  async function logOut() {
    if (auth === null) return;
    try {
      await signOut(auth);
      setDemoEditorOpen(false);
    } catch (error) {
      setActionError(errorMessage(error));
    }
  }

  async function createEventDocument() {
    setIsInitializing(true);
    setActionError('');
    try {
      await initializeEventDocument();
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setIsInitializing(false);
    }
  }

  async function saveAgenda(rows: Activity[]) {
    if (demoEditorOpen) {
      updateDemoContent({ section: 'agenda', rows });
      return;
    }
    await saveEventSection('agenda', rows);
  }

  async function saveChallenges(rows: Challenge[]) {
    if (demoEditorOpen) {
      updateDemoContent({ section: 'challenges', rows });
      return;
    }
    await saveEventSection('challenges', rows);
  }

  async function saveAnnouncements(rows: Announcement[]) {
    if (demoEditorOpen) {
      updateDemoContent({ section: 'announcements', rows });
      return;
    }
    await saveEventSection('announcements', rows);
  }

  const canEdit = access === 'admin' || demoEditorOpen;
  const canInitialize =
    access === 'admin' &&
    status.mode === 'error' &&
    status.message.startsWith('No existe events/i2h2027');

  return (
    <ScreenFrame title="Administración">
      <Body muted>
        Gestiona la información del evento y el registro de grupos desde un acceso reservado al equipo organizador.
      </Body>

      {authError ? <StateMessage error title="No se pudo verificar el acceso" message={authError} /> : null}
      {actionError ? <StateMessage error title="Acción no completada" message={actionError} /> : null}

      {!firebaseConfigured && !demoEditorOpen ? (
        <Card>
          <Heading>Vista de muestra</Heading>
          <Body muted>
            Los cambios solo se mantienen en esta sesión y no se publican en Firebase.
          </Body>
          <AppButton label="Abrir editor de muestra" onPress={() => setDemoEditorOpen(true)} />
        </Card>
      ) : null}

      {firebaseConfigured && access === 'signed-out' ? (
        <View style={styles.accessPanel}>
          <Card accent>
            <Label tone="lime">PANEL DEL EQUIPO ORGANIZADOR</Label>
            <Heading>Acceso de administración</Heading>
            <Body muted>
              Inicia sesión con una cuenta habilitada. La creación de cuentas y la asignación de permisos se gestionan fuera de la app.
            </Body>
            <Field
              keyboardType="email-address"
              label="Correo"
              onChangeText={setEmail}
              placeholder="admin@evento.com"
              value={email}
            />
            <Field
              label="Contraseña"
              onChangeText={setPassword}
              placeholder="Contraseña"
              secureTextEntry
              value={password}
            />
            <AppButton label="Entrar al panel" onPress={() => void logIn()} />
          </Card>
        </View>
      ) : null}

      {access === 'checking' ? (
        <StateMessage loading title="Verificando acceso" message="Comprobando el rol de administración…" />
      ) : null}

      {access === 'denied' ? (
        <Card error>
          <Heading>Cuenta sin permisos</Heading>
          <Body muted>
            Esta cuenta no tiene un documento admins/{user?.uid ?? 'UID'} en Firestore.
          </Body>
          <Body muted>
            Un administrador del proyecto debe crear ese documento desde Firebase Console. No se puede habilitar este permiso desde la app.
          </Body>
          <AppButton label="Cerrar sesión" onPress={() => void logOut()} variant="secondary" />
        </Card>
      ) : null}

      {canEdit && status.mode === 'error' ? (
        <Card error>
          <Heading>El contenido requiere atención</Heading>
          <Body muted>{status.message}</Body>
          {canInitialize ? (
            <AppButton
              disabled={isInitializing}
              label={isInitializing ? 'Inicializando…' : 'Crear documento vacío del evento'}
              onPress={() => void createEventDocument()}
            />
          ) : null}
        </Card>
      ) : null}

      {canEdit && status.mode === 'loading' ? (
        <StateMessage loading title="Cargando contenido" message="Espera a que Firestore confirme el documento antes de editar." />
      ) : null}

      {canEdit && (status.mode === 'connected' || status.mode === 'demo') ? (
        <>
          {firebaseConfigured && access === 'admin' ? (
            <View style={styles.logout}>
              <Body muted>Sesión: {user?.email ?? user?.uid}</Body>
              <AppButton label="Cerrar sesión" onPress={() => void logOut()} variant="secondary" />
            </View>
          ) : (
            <Card>
              <Heading>Modo de muestra</Heading>
              <Body muted>Los cambios son locales y no se guardan en Firestore.</Body>
              <AppButton label="Cerrar vista de muestra" onPress={() => setDemoEditorOpen(false)} variant="secondary" />
            </Card>
          )}
          <AdminContentEditor
            content={status.content ?? emptyEventContent}
            onSaveAgenda={saveAgenda}
            onSaveChallenges={saveChallenges}
            onSaveAnnouncements={saveAnnouncements}
            persisted={firebaseConfigured && access === 'admin'}
          />
        </>
      ) : null}
    </ScreenFrame>
  );
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
}

const styles = StyleSheet.create({
  accessPanel: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
  },
  logout: {
    gap: theme.spacing.s,
  },
});
