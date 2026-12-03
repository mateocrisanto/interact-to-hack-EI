import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppButton, Body, Card, Field, StateMessage } from './ui';
import {
  sendMentorMessage,
  watchConversationMessages,
  type MentorMessage,
} from '../lib/mentorSupport';
import { auth } from '../lib/firebase';
import { theme } from '../theme';

export function MentorChatThread({
  conversationId,
  currentUserId,
  otherParty,
}: {
  conversationId: string;
  currentUserId: string;
  otherParty: string;
}) {
  const [messages, setMessages] = useState<MentorMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    return watchConversationMessages(
      conversationId,
      (rows) => {
        setMessages(rows);
        setError('');
      },
      (listenError) => setError(listenError.message),
    );
  }, [conversationId]);

  async function send() {
    setIsSending(true);
    setError('');
    try {
      await sendMentorMessage(conversationId, draft);
      setDraft('');
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'No se pudo enviar el mensaje.');
    } finally {
      setIsSending(false);
    }
  }

  return (
    <View style={styles.container}>
      {error ? <StateMessage error title="Chat no disponible" message={error} /> : null}
      {messages.length === 0 ? (
        <StateMessage title="Conversación nueva" message={`Escribe el primer mensaje para ${otherParty}.`} />
      ) : (
        messages.map((message) => (
          <Card key={message.id} accent={message.senderUid === currentUserId}>
            <Body muted>{message.senderUid === currentUserId ? 'Tú' : otherParty}</Body>
            <Body>{message.text}</Body>
            <Body muted>{message.createdAt.toLocaleString()}</Body>
          </Card>
        ))
      )}
      <Field
        label="Mensaje"
        multiline
        onChangeText={setDraft}
        placeholder="Escribe tu mensaje"
        value={draft}
      />
      <AppButton
        disabled={isSending || !draft.trim() || auth?.currentUser == null}
        label={isSending ? 'Enviando…' : 'Enviar mensaje'}
        onPress={() => void send()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.m,
  },
});
