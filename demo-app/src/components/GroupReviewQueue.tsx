import { useEffect, useMemo, useState } from 'react';
import { collection, deleteField, onSnapshot, serverTimestamp, updateDoc, doc, Timestamp } from 'firebase/firestore';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppButton, Body, Card, Heading, Label, StateMessage } from './ui';
import { auth, firestore } from '../lib/firebase';
import type { GroupReviewStatus } from '../lib/groupProfile';
import { theme } from '../theme';

type ReviewFilter = 'pending' | 'verified' | 'rejected';

type GroupRequest = {
  id: string;
  status: GroupReviewStatus;
  groupName: string | null;
  leaderName: string | null;
  memberNames: string[];
  createdAt: Date | null;
};

const filters: { id: ReviewFilter; label: string }[] = [
  { id: 'pending', label: 'Pendientes' },
  { id: 'verified', label: 'Verificados' },
  { id: 'rejected', label: 'Rechazados' },
];

export function GroupReviewQueue() {
  const [groups, setGroups] = useState<GroupRequest[]>([]);
  const [activeFilter, setActiveFilter] = useState<ReviewFilter>('pending');
  const [isLoading, setIsLoading] = useState(firestore !== null);
  const [actingId, setActingId] = useState<string | null>(null);
  const [confirmRejectId, setConfirmRejectId] = useState<string | null>(null);
  const [error, setError] = useState(
    firestore === null ? 'Firebase no está configurado; no se pueden consultar los grupos.' : '',
  );
  const [message, setMessage] = useState('');

  useEffect(() => {
    const database = firestore;
    if (database === null) return;

    return onSnapshot(
      collection(database, 'groups'),
      (snapshot) => {
        let invalidStatusFound = false;
        const rows = snapshot.docs.flatMap((group): GroupRequest[] => {
          const data = group.data();
          if (
            data.status !== undefined &&
            data.status !== 'pending' &&
            data.status !== 'verified' &&
            data.status !== 'rejected'
          ) {
            invalidStatusFound = true;
            return [];
          }
          return [{
            id: group.id,
            status: data.status ?? 'pending',
            groupName: typeof data.groupName === 'string' ? data.groupName : null,
            leaderName: typeof data.leaderName === 'string' ? data.leaderName : null,
            memberNames:
              Array.isArray(data.memberNames) &&
              data.memberNames.every((name: unknown) => typeof name === 'string')
                ? data.memberNames
                : [],
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null,
          }];
        });
        rows.sort((left, right) => (right.createdAt?.getTime() ?? 0) - (left.createdAt?.getTime() ?? 0));
        setGroups(rows);
        setIsLoading(false);
        setError(
          invalidStatusFound
            ? 'Algunos grupos tienen un estado desconocido y no se muestran. Revisa esos registros en Firestore.'
            : '',
        );
      },
      (snapshotError) => {
        setError(snapshotError.message || 'No se pudieron cargar los grupos.');
        setIsLoading(false);
      },
    );
  }, []);

  const counts = useMemo(
    () => ({
      pending: groups.filter((group) => group.status === 'pending').length,
      verified: groups.filter((group) => group.status === 'verified').length,
      rejected: groups.filter((group) => group.status === 'rejected').length,
    }),
    [groups],
  );
  const visibleGroups = groups.filter((group) => group.status === activeFilter);

  async function reviewGroup(group: GroupRequest, status: 'verified' | 'rejected') {
    const user = auth?.currentUser;
    if (firestore === null || user === null || user === undefined) {
      setError('La sesión administrativa expiró. Inicia sesión de nuevo.');
      return;
    }

    setActingId(group.id);
    setError('');
    setMessage('');
    try {
      const review = {
        status,
        reviewedBy: user.uid,
        reviewedAt: serverTimestamp(),
      };
      await updateDoc(doc(firestore, 'groups', group.id), status === 'rejected'
        ? {
            ...review,
            groupName: deleteField(),
            leaderName: deleteField(),
            memberNames: deleteField(),
          }
        : review);
      setMessage(
        status === 'verified'
          ? 'Grupo verificado. El encargado verá el cambio en su perfil.'
          : 'Grupo rechazado. Sus datos personales se ocultaron y el encargado verá el estado.',
      );
      setConfirmRejectId(null);
    } catch (reviewError) {
      setError(reviewError instanceof Error ? reviewError.message : 'No se pudo actualizar el estado del grupo.');
    } finally {
      setActingId(null);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.filterRow} accessibilityRole="tablist">
        {filters.map((filter) => (
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: activeFilter === filter.id }}
            key={filter.id}
            onPress={() => setActiveFilter(filter.id)}
            style={[styles.filter, activeFilter === filter.id && styles.selectedFilter]}
          >
            <Text style={[styles.filterText, activeFilter === filter.id && styles.selectedFilterText]}>
              {filter.label} ({counts[filter.id]})
            </Text>
          </Pressable>
        ))}
      </View>

      {error ? <StateMessage error title="No se pudo completar la acción" message={error} /> : null}
      {message ? <StateMessage title="Actualización" message={message} /> : null}
      {isLoading ? (
        <StateMessage loading title="Cargando grupos" message="Consultando los registros en tiempo real." />
      ) : null}
      {!isLoading && !error && visibleGroups.length === 0 ? (
        <StateMessage
          title={activeFilter === 'pending' ? 'No hay grupos pendientes' : 'Sin registros'}
          message="Los grupos que coincidan con este estado aparecerán aquí."
        />
      ) : null}

      {visibleGroups.map((group) => (
        <Card key={group.id} accent={group.status === 'verified'}>
          <Label tone={group.status === 'rejected' ? 'error' : 'lime'}>
            {group.status === 'pending' ? 'PENDIENTE' : group.status === 'verified' ? 'VERIFICADO' : 'RECHAZADO'}
          </Label>
          <Heading>{group.groupName ?? 'Datos personales ocultos'}</Heading>
          <Body muted>Encargado: {group.leaderName ?? 'No disponible'}</Body>
          <Body muted>
            Integrantes: {group.memberNames.length ? group.memberNames.join(', ') : 'No disponibles'}
          </Body>
          <Body muted>ID: {group.id}</Body>
          {group.createdAt ? (
            <Body muted>Registrado: {group.createdAt.toLocaleString()}</Body>
          ) : null}
          {group.status === 'pending' ? (
            <View style={styles.actions}>
              <AppButton
                disabled={actingId !== null}
                label={actingId === group.id ? 'Actualizando…' : 'Verificar grupo'}
                onPress={() => void reviewGroup(group, 'verified')}
              />
              {confirmRejectId === group.id ? (
                <>
                  <Body>
                    Al confirmar, se eliminarán del registro el nombre del grupo, el encargado y los integrantes. Solo se conservará el estado mínimo.
                  </Body>
                  <AppButton
                    disabled={actingId !== null}
                    label={actingId === group.id ? 'Actualizando…' : 'Confirmar rechazo y ocultar datos'}
                    onPress={() => void reviewGroup(group, 'rejected')}
                  />
                  <AppButton
                    disabled={actingId !== null}
                    label="Cancelar rechazo"
                    onPress={() => setConfirmRejectId(null)}
                    variant="secondary"
                  />
                </>
              ) : (
                <AppButton
                  disabled={actingId !== null}
                  label="Rechazar grupo"
                  onPress={() => setConfirmRejectId(group.id)}
                  variant="secondary"
                />
              )}
            </View>
          ) : null}
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.m,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
  },
  filter: {
    minHeight: theme.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.control,
  },
  selectedFilter: {
    borderColor: theme.colors.lime,
    backgroundColor: theme.colors.surface,
  },
  filterText: {
    color: theme.colors.muted,
    fontFamily: theme.typography.body,
    fontSize: 13,
  },
  selectedFilterText: {
    color: theme.colors.lime,
  },
  actions: {
    gap: theme.spacing.s,
  },
});
