import { doc, runTransaction } from 'firebase/firestore';
import { firestore } from './firebase';
import type { EventContent } from './content';

export type ManagedContentSection = 'agenda' | 'challenges' | 'announcements';

export const emptyEventContent: EventContent = {
  agenda: [],
  challenges: [],
  places: [],
  sponsors: [],
  mentors: [],
  announcements: [],
};

function requireFirestore() {
  if (firestore === null) {
    throw new Error('Configura Firebase antes de guardar contenido.');
  }
  return firestore;
}

export async function initializeEventDocument(): Promise<void> {
  const database = requireFirestore();
  const eventRef = doc(database, 'events', 'i2h2027');

  await runTransaction(database, async (transaction) => {
    const snapshot = await transaction.get(eventRef);
    if (snapshot.exists()) {
      throw new Error('El documento del evento ya existe; no se reemplazó su contenido.');
    }
    transaction.set(eventRef, emptyEventContent);
  });
}

export async function saveEventSection<K extends ManagedContentSection>(
  section: K,
  rows: EventContent[K],
): Promise<void> {
  const database = requireFirestore();
  const eventRef = doc(database, 'events', 'i2h2027');

  await runTransaction(database, async (transaction) => {
    const snapshot = await transaction.get(eventRef);
    if (!snapshot.exists()) {
      throw new Error('Inicializa el documento events/i2h2027 antes de editar contenido.');
    }
    transaction.update(eventRef, { [section]: rows });
  });
}
