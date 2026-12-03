import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton, Body, Card, Field, Heading, Label, ScreenFrame, StateMessage } from '../components/ui';
import { loadGroupProfile, type GroupProfileData } from '../lib/groupProfile';
import { firebaseConfigured } from '../lib/firebase';
import { useEventContent } from '../providers/EventContentProvider';
import { theme } from '../theme';

export default function ProfileScreen() {
  const status = useEventContent();
  const [groupId, setGroupId] = useState('');
  const [profile, setProfile] = useState<GroupProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  async function viewGroupProfile() {
    setIsLoading(true);
    setError('');
    try {
      const groupProfile = await loadGroupProfile(groupId);
      setProfile(groupProfile);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el perfil grupal.');
    } finally {
      setIsLoading(false);
    }
  }

  function changeGroup() {
    setProfile(null);
    setGroupId('');
    setError('');
  }

  return (
    <ScreenFrame showProfile={false} status={status.mode} title="Perfil">
      <Label tone="lime">PERFIL · IDENTIFICADOR DE GRUPO</Label>
      {profile ? (
        <Card accent>
          <Body muted>Identificador del grupo</Body>
          <Text selectable style={styles.groupId}>{profile.id}</Text>
          <Heading>{profile.groupName}</Heading>
          <Heading>Persona encargada</Heading>
          <Body>{profile.leaderName}</Body>
          <Heading>Integrantes</Heading>
          <View style={styles.members}>
            {profile.memberNames.map((name, index) => (
              <Body key={`${index}-${name}`}>{name}</Body>
            ))}
          </View>
          <Body muted>Este perfil corresponde al grupo. No se asignan identificadores individuales.</Body>
          <AppButton label="Cambiar grupo" onPress={changeGroup} variant="secondary" />
        </Card>
      ) : (
        <Card>
          <Heading>Consultar perfil grupal</Heading>
          <Body muted>
            Ingresa el ID entregado al registrar el grupo. Quien tenga ese identificador podrá ver sus datos básicos; compártelo solo con sus integrantes.
          </Body>
          <Field
            label="Identificador del grupo"
            onChangeText={setGroupId}
            placeholder="Código del grupo"
            value={groupId}
          />
          {error ? <StateMessage error title="No se pudo cargar el grupo" message={error} /> : null}
          {!firebaseConfigured ? (
            <StateMessage
              title="Perfil no disponible en modo demo"
              message="El registro local no se guarda ni puede recuperarse desde esta pantalla."
            />
          ) : null}
          <AppButton
            disabled={!firebaseConfigured || isLoading || !groupId.trim()}
            label={isLoading ? 'Buscando…' : 'Ver mi grupo'}
            onPress={() => void viewGroupProfile()}
          />
        </Card>
      )}
      <AppButton label="Volver a la agenda" onPress={() => router.replace('/(tabs)/agenda')} />
      <AppButton label="Volver a la portada" onPress={() => router.replace('/')} variant="secondary" />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  groupId: {
    color: theme.colors.lime,
    fontSize: 20,
    fontWeight: '700',
  },
  members: {
    gap: theme.spacing.xs,
  },
});
