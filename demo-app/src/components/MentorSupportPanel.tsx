import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppButton, Body, Card, Field, Heading, StateMessage } from './ui';
import {
  connectGroupForMentorHelp,
  createAppointmentRequest,
  createMentorConversation,
  watchAvailableMentorSlots,
  watchGroupAppointments,
  type AppointmentRequest,
  type MentorSlot,
} from '../lib/mentorSupport';
import { firebaseConfigured, auth } from '../lib/firebase';
import { MentorChatThread } from './MentorChatThread';
import type { Mentor } from '../lib/content';
import { theme } from '../theme';

type Workflow = 'appointment' | 'chat' | null;

export function MentorSupportPanel({ mentor }: { mentor: Mentor }) {
  const [workflow, setWorkflow] = useState<Workflow>(null);
  const [groupId, setGroupId] = useState('');
  const [connectedGroupId, setConnectedGroupId] = useState('');
  const [slots, setSlots] = useState<MentorSlot[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRequest[]>([]);
  const [conversationId, setConversationId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isWorking, setIsWorking] = useState(false);

  useEffect(() => {
    if (workflow !== 'appointment' || !connectedGroupId) return undefined;
    return watchAvailableMentorSlots(
      mentor.id,
      setSlots,
      (listenError) => setError(listenError.message),
    );
  }, [connectedGroupId, mentor.id, workflow]);

  useEffect(() => {
    if (!connectedGroupId) return undefined;
    return watchGroupAppointments(
      connectedGroupId,
      mentor.id,
      setAppointments,
      (listenError) => setError(listenError.message),
    );
  }, [connectedGroupId, mentor.id]);

  function chooseWorkflow(next: Exclude<Workflow, null>) {
    setWorkflow(next);
    setConnectedGroupId('');
    setSlots([]);
    setAppointments([]);
    setConversationId('');
    setMessage('');
    setError('');
  }

  function switchWorkflow(next: Exclude<Workflow, null>) {
    setWorkflow(next);
    setConversationId('');
    setMessage('');
    setError('');
  }

  async function connectGroup() {
    setIsWorking(true);
    setError('');
    setMessage('');
    try {
      const cleanGroupId = groupId.trim();
      await connectGroupForMentorHelp(cleanGroupId);
      setGroupId(cleanGroupId);
      setConnectedGroupId(cleanGroupId);
      setMessage('Grupo validado. Ya puedes continuar.');
    } catch (connectError) {
      setError(connectError instanceof Error ? connectError.message : 'No se pudo validar el grupo.');
    } finally {
      setIsWorking(false);
    }
  }

  async function openChat() {
    setIsWorking(true);
    setError('');
    try {
      const id = await createMentorConversation(mentor.id, connectedGroupId);
      setConversationId(id);
    } catch (chatError) {
      setError(chatError instanceof Error ? chatError.message : 'No se pudo abrir el chat.');
    } finally {
      setIsWorking(false);
    }
  }

  async function requestAppointment(slot: MentorSlot) {
    setIsWorking(true);
    setError('');
    setMessage('');
    try {
      await createAppointmentRequest(slot.id, mentor.id, connectedGroupId);
      setMessage('Solicitud enviada. La cita queda pendiente de confirmación del mentor.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'No se pudo solicitar la cita.');
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <View style={styles.container}>
        <Heading>Solicitar ayuda a {mentor.name}</Heading>
        {workflow === null ? (
          <>
            <Body muted>Elige cómo quieres pedir ayuda. Necesitas el identificador de tu grupo.</Body>
            <AppButton
              disabled={!firebaseConfigured}
              label="Elegir una cita presencial"
              onPress={() => chooseWorkflow('appointment')}
            />
            <AppButton
              disabled={!firebaseConfigured}
              label="Abrir chat integrado"
              onPress={() => chooseWorkflow('chat')}
              variant="secondary"
            />
            {!firebaseConfigured ? (
              <StateMessage
                title="Firebase requerido"
                message="La demo no envía citas ni mensajes. Configura Firebase para habilitar estas acciones."
              />
            ) : null}
          </>
        ) : !connectedGroupId ? (
          <>
            <Body muted>
              Ingresa el identificador grupal. Se usará para asociar la conversación y no se pedirán nombres ni datos de contacto.
            </Body>
            <Field
              label="Identificador del grupo"
              onChangeText={setGroupId}
              placeholder="Código del grupo"
              value={groupId}
            />
            {error ? <StateMessage error title="No se pudo validar el grupo" message={error} /> : null}
            <AppButton
              disabled={isWorking || !groupId.trim()}
              label={isWorking ? 'Validando…' : 'Continuar'}
              onPress={() => void connectGroup()}
            />
            <AppButton label="Volver" onPress={() => setWorkflow(null)} variant="secondary" />
          </>
        ) : workflow === 'appointment' ? (
          <>
            <Body muted>
              Selecciona un horario publicado. La solicitud queda pendiente hasta que el mentor la confirme.
            </Body>
            {message ? <StateMessage title="Solicitud enviada" message={message} /> : null}
            {error ? <StateMessage error title="No se pudo solicitar la cita" message={error} /> : null}
            {slots.length === 0 ? (
              <StateMessage
                title="Sin horarios publicados"
                message="El mentor todavía no ha publicado horarios disponibles."
              />
            ) : (
              slots.map((slot) => (
                <Card key={slot.id}>
                  <Heading>{slot.startsAt.toLocaleString()}</Heading>
                  <Body muted>{slot.location}</Body>
                  <AppButton
                    disabled={isWorking}
                    label={isWorking ? 'Enviando…' : 'Solicitar este horario'}
                    onPress={() => void requestAppointment(slot)}
                  />
                </Card>
              ))
            )}
            {appointments.length > 0 ? (
              <>
                <Heading>Solicitudes de este grupo</Heading>
                {appointments.map((appointment) => (
                  <Card key={appointment.id}>
                    <Heading>{appointment.startsAt.toLocaleString()}</Heading>
                    <Body muted>{appointment.location}</Body>
                    <Body>
                      Estado: {appointment.status === 'pending'
                        ? 'Pendiente de confirmación'
                        : appointment.status === 'confirmed'
                          ? 'Cita confirmada'
                          : 'Solicitud rechazada'}
                    </Body>
                  </Card>
                ))}
              </>
            ) : null}
            <AppButton label="Abrir chat" onPress={() => switchWorkflow('chat')} variant="secondary" />
          </>
        ) : (
          <>
            {conversationId ? (
              <MentorChatThread
                conversationId={conversationId}
                currentUserId={auth?.currentUser?.uid ?? ''}
                otherParty={mentor.name}
              />
            ) : (
              <>
                <Body muted>
                  La conversación será visible para este grupo y el mentor asociado. No incluyas información sensible.
                </Body>
                {error ? <StateMessage error title="Chat no disponible" message={error} /> : null}
                <AppButton
                  disabled={isWorking}
                  label={isWorking ? 'Abriendo…' : 'Iniciar conversación'}
                  onPress={() => void openChat()}
                />
              </>
            )}
            <AppButton label="Ver horarios" onPress={() => switchWorkflow('appointment')} variant="secondary" />
          </>
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.m,
    paddingTop: theme.spacing.m,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
});
