import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppButton, Body, Card, Field, Heading, StateMessage } from './ui';
import {
  registerGroup,
  type GroupRegistrationInput,
  type GroupRegistrationReceipt,
} from '../lib/groupRegistration';
import { theme } from '../theme';

export function GroupRegistrationForm() {
  const [groupName, setGroupName] = useState('');
  const [leaderName, setLeaderName] = useState('');
  const [memberNamesText, setMemberNamesText] = useState('');
  const [hasConsent, setHasConsent] = useState(false);
  const [receipt, setReceipt] = useState<GroupRegistrationReceipt | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitRegistration() {
    setErrorMessage('');
    const memberNames = memberNamesText
      .split(/\r?\n/)
      .map((name) => name.trim())
      .filter(Boolean);

    if (groupName.trim().length < 2 || leaderName.trim().length < 2) {
      setErrorMessage('Escribe el nombre del grupo y el de la persona encargada.');
      return;
    }
    if (memberNames.length < 1 || memberNames.length > 8) {
      setErrorMessage('Registra entre 1 y 8 integrantes, uno por línea.');
      return;
    }
    if (memberNames.some((name) => name.length > 80)) {
      setErrorMessage('Cada nombre de integrante debe tener menos de 80 caracteres.');
      return;
    }
    if (!hasConsent) {
      setErrorMessage('Confirma que tienes autorización para registrar los nombres del grupo.');
      return;
    }

    const input: GroupRegistrationInput = {
      groupName: groupName.trim(),
      leaderName: leaderName.trim(),
      memberNames,
    };

    setIsSubmitting(true);
    try {
      const result = await registerGroup(input);
      setReceipt(result);
      setGroupName('');
      setLeaderName('');
      setMemberNamesText('');
      setHasConsent(false);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'No se pudo registrar el grupo. Inténtalo de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function startAnotherRegistration() {
    setReceipt(null);
    setErrorMessage('');
  }

  return (
    <View style={styles.container}>
      {receipt ? (
        <Card accent>
          <Heading>{receipt.persisted ? 'Registro enviado' : 'Grupo registrado en modo demo'}</Heading>
          <Body>{receipt.groupName}</Body>
          <Body muted>Identificador del grupo</Body>
          <Text selectable style={styles.groupId}>
            {receipt.groupId}
          </Text>
          <Body muted>
            {receipt.persisted
              ? 'El grupo quedó pendiente de verificación. Comparte el identificador con quienes deban vincular su cuenta.'
              : 'Modo demo: el registro solo se conservó en esta pantalla.'}
          </Body>
          {!receipt.persisted ? (
            <AppButton label="Registrar otro grupo" onPress={startAnotherRegistration} variant="secondary" />
          ) : null}
        </Card>
      ) : (
        <>
          <Body muted>La persona encargada registra el grupo y los nombres de sus integrantes.</Body>
          <Field
            label="Nombre del grupo"
            onChangeText={setGroupName}
            placeholder="Nombre del grupo"
            value={groupName}
          />
          <Field
            label="Nombre de la persona encargada"
            onChangeText={setLeaderName}
            placeholder="Nombre del encargado"
            value={leaderName}
          />
          <Field
            label="Nombres de integrantes (uno por línea)"
            multiline
            onChangeText={setMemberNamesText}
            placeholder={'Integrante 1\nIntegrante 2'}
            value={memberNamesText}
          />
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: hasConsent }}
            onPress={() => setHasConsent((current) => !current)}
            style={styles.consent}
          >
            <View style={[styles.checkbox, hasConsent && styles.checkboxChecked]}>
              {hasConsent ? <Text style={styles.checkmark}>✓</Text> : null}
            </View>
            <Body>
              Confirmo que cuento con autorización para registrar los nombres de las personas del grupo.
            </Body>
          </Pressable>
          {errorMessage ? (
            <StateMessage error title="No se pudo completar el registro" message={errorMessage} />
          ) : null}
          <AppButton
            disabled={isSubmitting}
            label={isSubmitting ? 'Registrando…' : 'Registrar grupo'}
            onPress={() => void submitRegistration()}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.m,
  },
  consent: {
    minHeight: theme.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.s,
  },
  checkbox: {
    width: theme.touchTarget,
    height: theme.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.muted,
    borderRadius: theme.radius.control,
  },
  checkboxChecked: {
    borderColor: theme.colors.lime,
    backgroundColor: theme.colors.surface,
  },
  checkmark: {
    color: theme.colors.lime,
    fontFamily: theme.typography.label,
    fontSize: 22,
  },
  groupId: {
    color: theme.colors.lime,
    fontFamily: theme.typography.display,
    fontSize: 20,
  },
});
