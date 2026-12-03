import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { demoContent } from '../lib/demo-content';
import { firebaseConfigured, firestore } from '../lib/firebase';
import { parseEventContent, type EventContent } from '../lib/content';

export type ContentStatus =
  | { mode: 'loading'; content: null; message: string }
  | { mode: 'demo'; content: EventContent; message: string }
  | { mode: 'connected'; content: EventContent; message: string }
  | { mode: 'error'; content: null; message: string };

const EventContentContext = createContext<ContentStatus | null>(null);

export function EventContentProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<ContentStatus>(() => {
    if (!firebaseConfigured || firestore === null) {
      return {
        mode: 'demo',
        content: demoContent,
        message: 'MODO DEMO · Contenido de muestra; no es información oficial.',
      };
    }

    return {
      mode: 'loading',
      content: null,
      message: 'Cargando contenido del evento…',
    };
  });

  useEffect(() => {
    if (!firebaseConfigured || firestore === null) {
      return undefined;
    }

    const eventDocument = doc(firestore, 'events', 'i2h2027');
    const unsubscribe = onSnapshot(
      eventDocument,
      (snapshot) => {
        if (!snapshot.exists()) {
          setStatus({
            mode: 'error',
            content: null,
            message: 'No existe events/i2h2027 en Firestore. Revisa el documento y vuelve a intentarlo.',
          });
          return;
        }

        const parsed = parseEventContent(snapshot.data());
        if (!parsed.ok) {
          setStatus({
            mode: 'error',
            content: null,
            message: `El contenido de Firestore no cumple el esquema esperado: ${parsed.error}`,
          });
          return;
        }

        setStatus({
          mode: 'connected',
          content: parsed.value,
          message: 'FIRESTORE · Contenido leído del documento events/i2h2027.',
        });
      },
      (error) => {
        setStatus({
          mode: 'error',
          content: null,
          message: `No se pudo leer Firestore: ${error.message}`,
        });
      },
    );

    return unsubscribe;
  }, []);

  return <EventContentContext.Provider value={status}>{children}</EventContentContext.Provider>;
}

export function useEventContent(): ContentStatus {
  const value = useContext(EventContentContext);
  if (value === null) {
    throw new Error('useEventContent debe usarse dentro de EventContentProvider.');
  }
  return value;
}
