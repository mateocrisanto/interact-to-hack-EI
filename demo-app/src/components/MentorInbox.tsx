import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  getDoc,
  doc,
} from 'firebase/firestore';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { AppButton, Body, Card, Field, Heading, ScreenFrame, StateMessage } from './ui';
import { MentorChatThread } from './MentorChatThread';
import {
  publishMentorSlot,
  respondToAppointment,
  watchMentorAppointments,
  watchMentorConversations,
  watchMentorSlots,
  type AppointmentRequest,
  type MentorConversation,
  type MentorSlot,
} from '../lib/mentorSupport';
import { auth, firebaseConfigured, firestore } from '../lib/firebase';
import type { ContentStatus } from '../providers/EventContentProvider';
import { theme } from '../theme';

type AccessState = 'signed-out' | 'checking' | 'mentor' | 'denied';
type InboxTab = 'appointments' | 'chat' | 'availability';

export function MentorInbox({ status }: { status: ContentStatus['mode'] }) {
  const [access, setAccess] = useState<AccessState>('signed-out');
  const [user, setUser] = useState<User | null>(null);
  const [mentorId, setMentorId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const currentAuth = auth;
    const database = firestore;
    if (!firebaseConfigured || currentAuth === null || database === null) return undefined;

    let active = true;
    const unsubscribe = onAuthStateChanged(currentAuth, (currentUser) => {
      if (!active) return;
      setUser(currentUser);
      setAuthError('');
      setMentorId('');
      if (currentUser === null || currentUser.isAnonymous) {
        setAccess('signed-out');
        return;
      }

      setAccess('checking');
      void getDoc(doc(database, 'mentorAccounts', currentUser.uid))
        .then((snapshot) => {
          if (!active) return;
          const value = snapshot.data()?.mentorId;
          if (snapshot.exists() && typeof value === 'string' && value.trim()) {
            setMentorId(value);
            setAccess('mentor');
          } else {
            setAccess('denied');
          }
        })
        .catch((error: unknown) => {
          if (!active) return;
          setAccess('denied');
          setAuthError(error instanceof Error ? error.message : 'No se pudo verificar el rol de mentor.');
        });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  async function logIn() {
    if (!firebaseConfigured || auth === null) {
      setAuthError('Firebase Authentication no está configurado.');
      return;
    }
    if (!email.trim() || !password) {
      setAuthError('Escribe el correo y la contraseña de mentor.');
      return;
    }
    setAuthError('');
    setAccess('checking');
    try {
      if (auth.currentUser !== null) await signOut(auth);
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      setAccess('signed-out');
      setAuthError(error instanceof Error ? error.message : 'No se pudo iniciar sesión.');
    }
  }

  async function logOut() {
    if (auth === null) return;
    try {
      await signOut(auth);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'No se pudo cerrar sesión.');
    }
  }

  if (!firebaseConfigured || auth === null || firestore === null) {
    return (
      <ScreenFrame status={status} title="Bandeja de mentor">
        <StateMessage
          title="Firebase requerido"
          message="La bandeja de mentor necesita Firebase conectado para recibir solicitudes privadas."
        />
      </ScreenFrame>
    );
  }

  return (
    <ScreenFrame status={status} title="Bandeja de mentor">
      {access === 'checking' ? (
        <StateMessage title="Verificando acceso" message="Comprobando la cuenta y el rol de mentor…" />
      ) : access === 'mentor' ? (
        <MentorWorkspace
          mentorId={mentorId}
          userId={user?.uid ?? ''}
          onLogOut={() => void logOut()}
        />
      ) : (
        <>
          {access === 'denied' ? (
            <StateMessage
              error
              title="Cuenta sin permisos de mentor"
              message={authError || 'La cuenta no tiene mentorAccounts/{uid} configurado en Firestore.'}
            />
          ) : authError ? (
            <StateMessage error title="No se pudo iniciar sesión" message={authError} />
          ) : null}
          {user?.isAnonymous ? (
            <Body muted>La sesión de participante no puede acceder a la bandeja del mentor.</Body>
          ) : null}
          <Card>
            <Heading>Acceso de mentor</Heading>
            <Body muted>Inicia sesión con la cuenta que la organización vinculó a tu perfil.</Body>
            <Field
              keyboardType="email-address"
              label="Correo"
              onChangeText={setEmail}
              placeholder="mentor@evento.com"
              value={email}
            />
            <Field
              label="Contraseña"
              onChangeText={setPassword}
              placeholder="Contraseña"
              secureTextEntry
              value={password}
            />
            <AppButton label="Iniciar sesión" onPress={() => void logIn()} />
            {access === 'denied' ? (
              <AppButton label="Cerrar sesión" onPress={() => void logOut()} variant="secondary" />
            ) : null}
          </Card>
        </>
      )}
    </ScreenFrame>
  );
}

function MentorWorkspace({
  mentorId,
  userId,
  onLogOut,
}: {
  mentorId: string;
  userId: string;
  onLogOut: () => void;
}) {
  const [tab, setTab] = useState<InboxTab>('appointments');
  const [appointments, setAppointments] = useState<AppointmentRequest[]>([]);
  const [conversations, setConversations] = useState<MentorConversation[]>([]);
  const [slots, setSlots] = useState<MentorSlot[]>([]);
  const [selectedConversation, setSelectedConversation] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [isWorking, setIsWorking] = useState(false);

  useEffect(() => {
    const unsubscribers = [
      watchMentorAppointments(mentorId, setAppointments, (value) => setError(value.message)),
      watchMentorConversations(mentorId, setConversations, (value) => setError(value.message)),
      watchMentorSlots(mentorId, setSlots, (value) => setError(value.message)),
    ];
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [mentorId]);

  async function publishSlot() {
    setIsWorking(true);
    setError('');
    setFeedback('');
    try {
      await publishMentorSlot(mentorId, date.trim(), time.trim(), location);
      setDate('');
      setTime('');
      setLocation('');
      setFeedback('Horario publicado.');
    } catch (publishError) {
      setError(publishError instanceof Error ? publishError.message : 'No se pudo publicar el horario.');
    } finally {
      setIsWorking(false);
    }
  }

  async function answerAppointment(
    appointment: AppointmentRequest,
    response: 'confirmed' | 'declined',
  ) {
    setIsWorking(true);
    setError('');
    setFeedback('');
    try {
      await respondToAppointment(appointment, response);
      setFeedback(response === 'confirmed' ? 'Cita confirmada.' : 'Solicitud rechazada; el horario quedó disponible.');
    } catch (answerError) {
      setError(answerError instanceof Error ? answerError.message : 'No se pudo actualizar la solicitud.');
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <View style={styles.workspace}>
      <Body muted>Sesión: {auth?.currentUser?.email ?? userId}</Body>
      <AppButton label="Cerrar sesión" onPress={onLogOut} variant="secondary" />
      <View style={styles.tabs}>
        {([
          ['appointments', 'Citas'],
          ['chat', 'Chats'],
          ['availability', 'Horarios'],
        ] as const).map(([id, label]) => (
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === id }}
            key={id}
            onPress={() => setTab(id)}
            style={[styles.tab, tab === id && styles.selectedTab]}
          >
            <Text style={[styles.tabText, tab === id && styles.selectedTabText]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {error ? <StateMessage error title="Acción no completada" message={error} /> : null}
      {feedback ? <StateMessage title="Listo" message={feedback} /> : null}

      {tab === 'appointments' ? (
        <View style={styles.content}>
          <Heading>Solicitudes de cita</Heading>
          {appointments.length === 0 ? (
            <StateMessage title="Sin solicitudes" message="Las nuevas solicitudes de los grupos aparecerán aquí." />
          ) : (
            appointments.map((appointment) => (
              <Card key={appointment.id}>
                <Heading>Grupo {appointment.groupId}</Heading>
                <Body>{appointment.startsAt.toLocaleString()}</Body>
                <Body muted>{appointment.location}</Body>
                <Body muted>
                  Estado: {appointment.status === 'pending'
                    ? 'Pendiente'
                    : appointment.status === 'confirmed'
                      ? 'Confirmada'
                      : 'Rechazada'}
                </Body>
                {appointment.status === 'pending' ? (
                  <>
                    <AppButton
                      disabled={isWorking}
                      label="Confirmar cita"
                      onPress={() => void answerAppointment(appointment, 'confirmed')}
                    />
                    <AppButton
                      disabled={isWorking}
                      label="Rechazar y liberar horario"
                      onPress={() => void answerAppointment(appointment, 'declined')}
                      variant="secondary"
                    />
                  </>
                ) : null}
              </Card>
            ))
          )}
        </View>
      ) : tab === 'chat' ? (
        <View style={styles.content}>
          <Heading>Conversaciones</Heading>
          {conversations.map((conversation) => (
            <AppButton
              key={conversation.id}
              label={`Grupo ${conversation.groupId}`}
              onPress={() => setSelectedConversation(conversation.id)}
              variant="secondary"
            />
          ))}
          {conversations.length === 0 ? (
            <StateMessage title="Sin conversaciones" message="Cuando un grupo inicie un chat, aparecerá aquí." />
          ) : null}
          {selectedConversation ? (
            <>
              <MentorChatThread
                conversationId={selectedConversation}
                currentUserId={userId}
                otherParty="Grupo"
              />
              <AppButton
                label="Cerrar conversación"
                onPress={() => setSelectedConversation('')}
                variant="secondary"
              />
            </>
          ) : null}
        </View>
      ) : (
        <View style={styles.content}>
          <Heading>Publicar disponibilidad</Heading>
          <Body muted>El horario será visible para que los grupos puedan solicitarlo.</Body>
          <Field label="Fecha (AAAA-MM-DD)" onChangeText={setDate} placeholder="2027-02-19" value={date} />
          <Field label="Hora (HH:MM)" onChangeText={setTime} placeholder="10:30" value={time} />
          <Field label="Lugar de la cita" onChangeText={setLocation} placeholder="Lugar confirmado" value={location} />
          <AppButton
            disabled={isWorking}
            label={isWorking ? 'Publicando…' : 'Publicar horario'}
            onPress={() => void publishSlot()}
          />
          {slots.map((slot) => (
            <Card key={slot.id}>
              <Heading>{slot.startsAt.toLocaleString()}</Heading>
              <Body muted>{slot.location}</Body>
              <Body muted>
                Estado: {slot.status === 'available' ? 'Disponible' : slot.status === 'pending' ? 'Pendiente' : 'Confirmada'}
              </Body>
            </Card>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  workspace: {
    gap: theme.spacing.m,
  },
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.s,
  },
  tab: {
    minHeight: theme.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.control,
  },
  selectedTab: {
    borderColor: theme.colors.lime,
  },
  tabText: {
    color: theme.colors.muted,
    fontSize: 14,
    fontWeight: '700',
  },
  selectedTabText: {
    color: theme.colors.lime,
  },
  content: {
    gap: theme.spacing.m,
  },
});
