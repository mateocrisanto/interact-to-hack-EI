import {
  addDoc,
  collection,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  signInAnonymously,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, firebaseConfigured, firestore } from './firebase';

export type MentorSlot = {
  id: string;
  mentorId: string;
  startsAt: Date;
  location: string;
  status: 'available' | 'pending' | 'confirmed';
  requestGroupId: string | null;
  requestUid: string | null;
};

export type AppointmentRequest = {
  id: string;
  slotId: string;
  mentorId: string;
  groupId: string;
  requesterUid: string;
  startsAt: Date;
  location: string;
  status: 'pending' | 'confirmed' | 'declined';
};

export type MentorConversation = {
  id: string;
  mentorId: string;
  groupId: string;
};

export type MentorMessage = {
  id: string;
  senderUid: string;
  text: string;
  createdAt: Date;
};

function requireFirebase() {
  if (!firebaseConfigured || auth === null || firestore === null) {
    throw new Error('D4 requiere Firebase configurado para enviar solicitudes o mensajes.');
  }
  return { currentAuth: auth, database: firestore };
}

async function getAnonymousUser(): Promise<User> {
  const { currentAuth } = requireFirebase();
  if (currentAuth.currentUser?.isAnonymous) return currentAuth.currentUser;

  if (currentAuth.currentUser !== null) {
    await signOut(currentAuth);
  }
  return (await signInAnonymously(currentAuth)).user;
}

export async function connectGroupForMentorHelp(groupId: string): Promise<void> {
  const cleanGroupId = groupId.trim();
  if (!cleanGroupId || cleanGroupId.length > 128) {
    throw new Error('Escribe un identificador de grupo válido.');
  }

  const { database } = requireFirebase();
  let user = await getAnonymousUser();
  let accessRef = doc(database, 'groupAccess', user.uid);
  let accessSnapshot = await getDoc(accessRef);

  if (accessSnapshot.exists() && accessSnapshot.data().groupId !== cleanGroupId) {
    const { currentAuth } = requireFirebase();
    await signOut(currentAuth);
    user = (await signInAnonymously(currentAuth)).user;
    accessRef = doc(database, 'groupAccess', user.uid);
    accessSnapshot = await getDoc(accessRef);
  }

  if (accessSnapshot.exists()) return;

  await setDoc(accessRef, {
    groupId: cleanGroupId,
    createdAt: serverTimestamp(),
  });
}

export function watchAvailableMentorSlots(
  mentorId: string,
  onRows: (rows: MentorSlot[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const { database } = requireFirebase();
  const slotsQuery = query(
    collection(database, 'mentorSlots'),
    where('status', '==', 'available'),
  );

  return onSnapshot(
    slotsQuery,
    (snapshot) => {
      const slots = snapshot.docs
        .map((slot) => parseSlot(slot.id, slot.data()))
        .filter((slot): slot is MentorSlot => slot !== null && slot.mentorId === mentorId)
        .sort((left, right) => left.startsAt.getTime() - right.startsAt.getTime());
      onRows(slots);
    },
    onError,
  );
}

export function watchMentorSlots(
  mentorId: string,
  onRows: (rows: MentorSlot[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const { database } = requireFirebase();
  const slotsQuery = query(
    collection(database, 'mentorSlots'),
    where('mentorId', '==', mentorId),
  );
  return onSnapshot(
    slotsQuery,
    (snapshot) => {
      const slots = snapshot.docs
        .map((slot) => parseSlot(slot.id, slot.data()))
        .filter((slot): slot is MentorSlot => slot !== null)
        .sort((left, right) => left.startsAt.getTime() - right.startsAt.getTime());
      onRows(slots);
    },
    onError,
  );
}

export function watchMentorAppointments(
  mentorId: string,
  onRows: (rows: AppointmentRequest[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const { database } = requireFirebase();
  const requestsQuery = query(
    collection(database, 'appointments'),
    where('mentorId', '==', mentorId),
  );
  return onSnapshot(
    requestsQuery,
    (snapshot) => {
      onRows(
        snapshot.docs
          .map((request) => parseAppointment(request.id, request.data()))
          .filter((request): request is AppointmentRequest => request !== null),
      );
    },
    onError,
  );
}

export function watchGroupAppointments(
  groupId: string,
  mentorId: string,
  onRows: (rows: AppointmentRequest[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const { database } = requireFirebase();
  const requestsQuery = query(
    collection(database, 'appointments'),
    where('groupId', '==', groupId),
  );
  return onSnapshot(
    requestsQuery,
    (snapshot) => {
      onRows(
        snapshot.docs
          .map((request) => parseAppointment(request.id, request.data()))
          .filter(
            (request): request is AppointmentRequest =>
              request !== null && request.mentorId === mentorId,
          ),
      );
    },
    onError,
  );
}

export function watchMentorConversations(
  mentorId: string,
  onRows: (rows: MentorConversation[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const { database } = requireFirebase();
  const conversationsQuery = query(
    collection(database, 'conversations'),
    where('mentorId', '==', mentorId),
  );
  return onSnapshot(
    conversationsQuery,
    (snapshot) => {
      const conversations = snapshot.docs
        .map((conversation) => parseConversation(conversation.id, conversation.data()))
        .filter((conversation): conversation is MentorConversation => conversation !== null);
      onRows(conversations);
    },
    onError,
  );
}

export function watchConversationMessages(
  conversationId: string,
  onRows: (rows: MentorMessage[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const { database } = requireFirebase();
  const messagesQuery = query(
    collection(database, 'conversations', conversationId, 'messages'),
    orderBy('createdAt', 'asc'),
  );
  return onSnapshot(
    messagesQuery,
    (snapshot) => {
      const messages = snapshot.docs
        .map((message) => parseMessage(message.id, message.data()))
        .filter((message): message is MentorMessage => message !== null);
      onRows(messages);
    },
    onError,
  );
}

export async function createAppointmentRequest(
  slotId: string,
  mentorId: string,
  groupId: string,
): Promise<void> {
  const { currentAuth, database } = requireFirebase();
  const user = currentAuth.currentUser;
  if (user === null || !user.isAnonymous) {
    throw new Error('Vuelve a validar el identificador de grupo antes de pedir la cita.');
  }

  const slotRef = doc(database, 'mentorSlots', slotId);
  const appointmentRef = doc(database, 'appointments', slotId);
  await runTransaction(database, async (transaction) => {
    const [slotSnapshot, appointmentSnapshot] = await Promise.all([
      transaction.get(slotRef),
      transaction.get(appointmentRef),
    ]);
    if (!slotSnapshot.exists() || slotSnapshot.data().status !== 'available') {
      throw new Error('Ese horario ya no está disponible. Actualiza la lista e inténtalo con otro.');
    }
    const slot = slotSnapshot.data();
    if (!(slot.startsAt instanceof Timestamp) || typeof slot.location !== 'string') {
      throw new Error('El horario publicado no contiene una fecha y un lugar válidos.');
    }
    if (appointmentSnapshot.exists() && appointmentSnapshot.data().status !== 'declined') {
      throw new Error('Ese horario ya tiene una solicitud. Elige otro horario disponible.');
    }

    transaction.update(slotRef, {
      status: 'pending',
      requestGroupId: groupId,
      requestUid: user.uid,
    });
    const appointment = {
      slotId,
      mentorId,
      groupId,
      requesterUid: user.uid,
      startsAt: slot.startsAt,
      location: slot.location,
      status: 'pending',
      createdAt: serverTimestamp(),
    };
    if (appointmentSnapshot.exists()) {
      transaction.update(appointmentRef, { ...appointment, resolvedAt: deleteField() });
    } else {
      transaction.set(appointmentRef, appointment);
    }
  });
}

export async function createMentorConversation(
  mentorId: string,
  groupId: string,
): Promise<string> {
  const { currentAuth, database } = requireFirebase();
  const user = currentAuth.currentUser;
  if (user === null || !user.isAnonymous) {
    throw new Error('Vuelve a validar el identificador de grupo antes de abrir el chat.');
  }

  const conversationId = `${encodeURIComponent(groupId)}--${encodeURIComponent(mentorId)}`;
  const conversationRef = doc(database, 'conversations', conversationId);
  await runTransaction(database, async (transaction) => {
    const snapshot = await transaction.get(conversationRef);
    if (snapshot.exists()) {
      const data = snapshot.data();
      if (data.groupId !== groupId || data.mentorId !== mentorId) {
        throw new Error('No se pudo validar la conversación para este grupo.');
      }
      return;
    }

    transaction.set(conversationRef, {
      groupId,
      mentorId,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
    });
  });
  return conversationId;
}

export async function sendMentorMessage(
  conversationId: string,
  text: string,
): Promise<void> {
  const { currentAuth, database } = requireFirebase();
  const user = currentAuth.currentUser;
  const cleanText = text.trim();
  if (user === null) throw new Error('Inicia sesión antes de enviar el mensaje.');
  if (!cleanText || cleanText.length > 2000) {
    throw new Error('El mensaje debe tener entre 1 y 2000 caracteres.');
  }

  await addDoc(collection(database, 'conversations', conversationId, 'messages'), {
    senderUid: user.uid,
    text: cleanText,
    createdAt: serverTimestamp(),
  });
}

export async function publishMentorSlot(
  mentorId: string,
  date: string,
  time: string,
  location: string,
): Promise<void> {
  const { database } = requireFirebase();
  const startsAt = new Date(`${date}T${time}:00`);
  const cleanLocation = location.trim();
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !/^\d{2}:\d{2}$/.test(time) ||
    Number.isNaN(startsAt.getTime()) ||
    startsAt.getFullYear() !== year ||
    startsAt.getMonth() + 1 !== month ||
    startsAt.getDate() !== day ||
    startsAt.getHours() !== hour ||
    startsAt.getMinutes() !== minute ||
    startsAt.getTime() <= Date.now()
  ) {
    throw new Error('Indica una fecha y hora futuras válidas.');
  }
  if (!cleanLocation || cleanLocation.length > 120) {
    throw new Error('Indica un lugar de hasta 120 caracteres.');
  }

  await addDoc(collection(database, 'mentorSlots'), {
    mentorId,
    startsAt: Timestamp.fromDate(startsAt),
    location: cleanLocation,
    status: 'available',
    requestGroupId: null,
    requestUid: null,
  });
}

export async function respondToAppointment(
  appointment: AppointmentRequest,
  response: 'confirmed' | 'declined',
): Promise<void> {
  const { database } = requireFirebase();
  const slotRef = doc(database, 'mentorSlots', appointment.slotId);
  const appointmentRef = doc(database, 'appointments', appointment.id);

  await runTransaction(database, async (transaction) => {
    const [slotSnapshot, appointmentSnapshot] = await Promise.all([
      transaction.get(slotRef),
      transaction.get(appointmentRef),
    ]);
    if (
      !slotSnapshot.exists() ||
      !appointmentSnapshot.exists() ||
      appointmentSnapshot.data().status !== 'pending'
    ) {
      throw new Error('La solicitud ya fue atendida o el horario ya no existe.');
    }

    transaction.update(appointmentRef, {
      status: response,
      resolvedAt: serverTimestamp(),
    });
    transaction.update(slotRef, {
      status: response === 'confirmed' ? 'confirmed' : 'available',
      requestGroupId: response === 'confirmed' ? appointment.groupId : null,
      requestUid: response === 'confirmed' ? appointment.requesterUid : null,
    });
  });
}

function parseSlot(id: string, value: Record<string, unknown>): MentorSlot | null {
  if (
    typeof value.mentorId !== 'string' ||
    !(value.startsAt instanceof Timestamp) ||
    typeof value.location !== 'string' ||
    (value.status !== 'available' && value.status !== 'pending' && value.status !== 'confirmed') ||
    (value.requestGroupId !== null && typeof value.requestGroupId !== 'string') ||
    (value.requestUid !== null && typeof value.requestUid !== 'string')
  ) {
    return null;
  }
  return {
    id,
    mentorId: value.mentorId,
    startsAt: value.startsAt.toDate(),
    location: value.location,
    status: value.status,
    requestGroupId: value.requestGroupId,
    requestUid: value.requestUid,
  };
}

function parseAppointment(id: string, value: Record<string, unknown>): AppointmentRequest | null {
  if (
    typeof value.slotId !== 'string' ||
    typeof value.mentorId !== 'string' ||
    typeof value.groupId !== 'string' ||
    typeof value.requesterUid !== 'string' ||
    !(value.startsAt instanceof Timestamp) ||
    typeof value.location !== 'string' ||
    (value.status !== 'pending' && value.status !== 'confirmed' && value.status !== 'declined')
  ) {
    return null;
  }
  return {
    id,
    slotId: value.slotId,
    mentorId: value.mentorId,
    groupId: value.groupId,
    requesterUid: value.requesterUid,
    startsAt: value.startsAt.toDate(),
    location: value.location,
    status: value.status,
  };
}

function parseConversation(id: string, value: Record<string, unknown>): MentorConversation | null {
  if (typeof value.mentorId !== 'string' || typeof value.groupId !== 'string') return null;
  return { id, mentorId: value.mentorId, groupId: value.groupId };
}

function parseMessage(id: string, value: Record<string, unknown>): MentorMessage | null {
  if (
    typeof value.senderUid !== 'string' ||
    typeof value.text !== 'string' ||
    !(value.createdAt instanceof Timestamp)
  ) {
    return null;
  }
  return {
    id,
    senderUid: value.senderUid,
    text: value.text,
    createdAt: value.createdAt.toDate(),
  };
}
