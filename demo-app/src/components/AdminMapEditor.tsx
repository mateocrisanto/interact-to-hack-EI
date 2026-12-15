import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppButton, Body, Card, Field, Heading, Label, StateMessage } from './ui';
import { firestore } from '../lib/firebase';
import type { CampusMapPointKind, CampusVenueCategory } from '../lib/campusMap';
import { theme } from '../theme';

type MapPoint = {
  id: string;
  kind: CampusMapPointKind;
  name: string;
  shortName: string;
  category: Exclude<CampusVenueCategory, 'ALL'>;
  lat: number;
  lng: number;
  description: string;
  accentColor: string;
};

type PointDraft = Omit<MapPoint, 'id'>;

const categories: { id: Exclude<CampusVenueCategory, 'ALL'>; label: string }[] = [
  { id: 'STAGE', label: 'Escenario' },
  { id: 'XR_MEDIA', label: 'XR y medios' },
  { id: 'IOT_HW', label: 'IoT y hardware' },
  { id: 'GAME_DEV', label: 'Videojuegos' },
  { id: 'CHALLENGE', label: 'Reto' },
];

const emptyDraft: PointDraft = {
  kind: 'venue',
  name: '',
  shortName: '',
  category: 'STAGE',
  lat: -0.1972,
  lng: -78.4357,
  description: '',
  accentColor: '#5CF000',
};

export function AdminMapEditor({ persisted }: { persisted: boolean }) {
  const [points, setPoints] = useState<MapPoint[]>([]);
  const [draft, setDraft] = useState<PointDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!persisted || firestore === null) return;
    return onSnapshot(
      collection(firestore, 'mapPoints'),
      (snapshot) => {
        setPoints(
          snapshot.docs.flatMap((point): MapPoint[] => {
            const data = point.data();
            if (
              typeof data.name !== 'string' ||
              typeof data.shortName !== 'string' ||
              (data.kind !== 'venue' && data.kind !== 'challenge') ||
              !categories.some((category) => category.id === data.category) ||
              typeof data.lat !== 'number' ||
              typeof data.lng !== 'number' ||
              typeof data.description !== 'string' ||
              typeof data.accentColor !== 'string'
            ) {
              return [];
            }
            return [{
              id: point.id,
              kind: data.kind,
              name: data.name,
              shortName: data.shortName,
              category: data.category,
              lat: data.lat,
              lng: data.lng,
              description: data.description,
              accentColor: data.accentColor,
            }];
          }),
        );
        setError('');
      },
      (snapshotError) => setError(snapshotError.message),
    );
  }, [persisted]);

  function editPoint(point: MapPoint) {
    setEditingId(point.id);
    setDraft({
      kind: point.kind,
      name: point.name,
      shortName: point.shortName,
      category: point.category,
      lat: point.lat,
      lng: point.lng,
      description: point.description,
      accentColor: point.accentColor,
    });
    setError('');
    setMessage('');
  }

  function reset() {
    setEditingId(null);
    setDraft(emptyDraft);
  }

  async function savePoint() {
    const name = draft.name.trim();
    const shortName = draft.shortName.trim();
    const description = draft.description.trim();
    const lat = Number(draft.lat);
    const lng = Number(draft.lng);
    if (name.length < 2 || shortName.length < 2 || description.length < 1) {
      setError('Completa nombre, nombre corto y descripción.');
      return;
    }
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      setError('Ingresa coordenadas válidas.');
      return;
    }
    if (!/^#[0-9A-Fa-f]{6}$/.test(draft.accentColor)) {
      setError('El color debe tener formato hexadecimal de seis dígitos.');
      return;
    }

    setIsSaving(true);
    setError('');
    setMessage('');
    const value = {
      ...draft,
      name,
      shortName,
      description,
      lat,
      lng,
    };
    try {
      if (!persisted) {
        const id = editingId ?? `demo-${Date.now()}`;
        setPoints((current) =>
          editingId
            ? current.map((point) => (point.id === editingId ? { id, ...value } : point))
            : [...current, { id, ...value }],
        );
      } else {
        if (firestore === null) throw new Error('Firebase no está disponible.');
        if (editingId) {
          await updateDoc(doc(firestore, 'mapPoints', editingId), {
            ...value,
            updatedAt: serverTimestamp(),
          });
        } else {
          await addDoc(collection(firestore, 'mapPoints'), {
            ...value,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      setMessage(editingId ? 'Punto actualizado.' : 'Punto agregado al mapa.');
      reset();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo guardar el punto.');
    } finally {
      setIsSaving(false);
    }
  }

  async function removePoint(point: MapPoint) {
    setIsSaving(true);
    setError('');
    setMessage('');
    try {
      if (persisted) {
        if (firestore === null) throw new Error('Firebase no está disponible.');
        await deleteDoc(doc(firestore, 'mapPoints', point.id));
      } else {
        setPoints((current) => current.filter((item) => item.id !== point.id));
      }
      setMessage('Punto eliminado.');
      if (editingId === point.id) reset();
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : 'No se pudo eliminar el punto.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <Heading>{editingId ? 'Editar punto del mapa' : 'Agregar punto al mapa'}</Heading>
      <Body muted>
        Los puntos de reto aparecen junto a las sedes oficiales. Usa coordenadas confirmadas por la organización.
      </Body>
      <View style={styles.optionGroup}>
        <Body>Tipo de punto</Body>
        <View style={styles.options}>
          {(['venue', 'challenge'] as const).map((kind) => (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ checked: draft.kind === kind }}
              key={kind}
              onPress={() => setDraft((current) => ({
                ...current,
                kind,
                category: kind === 'challenge' ? 'CHALLENGE' : current.category === 'CHALLENGE' ? 'STAGE' : current.category,
              }))}
              style={[styles.option, draft.kind === kind && styles.selectedOption]}
            >
              <Text style={styles.optionText}>{kind === 'venue' ? 'Sede' : 'Reto'}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={styles.optionGroup}>
        <Body>Categoría</Body>
        <View style={styles.options}>
          {categories
            .filter((category) => draft.kind === 'challenge' ? category.id === 'CHALLENGE' : category.id !== 'CHALLENGE')
            .map((category) => (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: draft.category === category.id }}
                key={category.id}
                onPress={() => setDraft((current) => ({ ...current, category: category.id }))}
                style={[styles.option, draft.category === category.id && styles.selectedOption]}
              >
                <Text style={styles.optionText}>{category.label}</Text>
              </Pressable>
            ))}
        </View>
      </View>
      <Field
        label="Nombre del punto"
        onChangeText={(name) => setDraft((current) => ({ ...current, name }))}
        placeholder="Nombre confirmado"
        value={draft.name}
      />
      <Field
        label="Nombre corto"
        onChangeText={(shortName) => setDraft((current) => ({ ...current, shortName }))}
        placeholder="Etiqueta del mapa"
        value={draft.shortName}
      />
      <Field
        label="Descripción"
        multiline
        onChangeText={(description) => setDraft((current) => ({ ...current, description }))}
        placeholder="Qué ocurre en este punto"
        value={draft.description}
      />
      <View style={styles.coordinates}>
        <View style={styles.coordinate}>
          <Field
            label="Latitud"
            onChangeText={(value) => setDraft((current) => ({ ...current, lat: Number(value) }))}
            placeholder="-0.1972"
            value={String(draft.lat)}
          />
        </View>
        <View style={styles.coordinate}>
          <Field
            label="Longitud"
            onChangeText={(value) => setDraft((current) => ({ ...current, lng: Number(value) }))}
            placeholder="-78.4357"
            value={String(draft.lng)}
          />
        </View>
      </View>
      <Field
        label="Color hexadecimal"
        onChangeText={(accentColor) => setDraft((current) => ({ ...current, accentColor }))}
        placeholder="#5CF000"
        value={draft.accentColor}
      />
      {error ? <StateMessage error title="No se pudo guardar el punto" message={error} /> : null}
      {message ? <StateMessage title="Mapa actualizado" message={message} /> : null}
      <AppButton
        disabled={isSaving}
        label={isSaving ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Agregar punto'}
        onPress={() => void savePoint()}
      />
      {editingId ? (
        <AppButton label="Cancelar edición" onPress={reset} variant="secondary" />
      ) : null}

      <Heading>Puntos personalizados</Heading>
      {points.length === 0 ? (
        <StateMessage title="Sin puntos personalizados" message="Agrega el primer punto confirmado." />
      ) : null}
      {points.map((point) => (
        <Card key={point.id}>
          <Label tone="lime">{point.kind === 'challenge' ? 'RETO' : 'SEDE'}</Label>
          <Heading>{point.name}</Heading>
          <Body muted>{point.description}</Body>
          <Body muted>
            {point.lat.toFixed(5)}, {point.lng.toFixed(5)}
          </Body>
          <AppButton label={`Editar ${point.shortName}`} onPress={() => editPoint(point)} variant="secondary" />
          <AppButton
            disabled={isSaving}
            label={`Eliminar ${point.shortName}`}
            onPress={() => void removePoint(point)}
            variant="secondary"
          />
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.m,
  },
  optionGroup: {
    gap: theme.spacing.s,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.s,
  },
  option: {
    minHeight: theme.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.control,
  },
  selectedOption: {
    borderColor: theme.colors.lime,
  },
  optionText: {
    color: theme.colors.text,
    fontFamily: theme.typography.body,
    fontSize: 13,
  },
  coordinates: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.m,
  },
  coordinate: {
    flexGrow: 1,
    flexBasis: '46%',
    minWidth: 140,
  },
});
