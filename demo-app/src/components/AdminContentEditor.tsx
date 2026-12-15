import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppButton, Body, Card, Field, Heading, Label, StateMessage } from './ui';
import { GroupReviewQueue } from './GroupReviewQueue';
import { AdminMapEditor } from './AdminMapEditor';
import type { Activity, ActivityState, Announcement, Challenge, EventContent } from '../lib/content';
import { theme } from '../theme';

type Props = {
  content: EventContent;
  onSaveAgenda: (rows: Activity[]) => Promise<void>;
  onSaveChallenges: (rows: Challenge[]) => Promise<void>;
  onSaveAnnouncements: (rows: Announcement[]) => Promise<void>;
  persisted: boolean;
};

type EditorTab = 'agenda' | 'challenges' | 'announcements' | 'groups' | 'map';

const tabs: { id: EditorTab; label: string }[] = [
  { id: 'agenda', label: 'Agenda' },
  { id: 'challenges', label: 'Retos' },
  { id: 'announcements', label: 'Anuncios' },
  { id: 'groups', label: 'Grupos' },
  { id: 'map', label: 'Mapa' },
];

export function AdminContentEditor(props: Props) {
  const [activeTab, setActiveTab] = useState<EditorTab>('agenda');
  const counts = {
    agenda: props.content.agenda.length,
    challenges: props.content.challenges.length,
    announcements: props.content.announcements.length,
  };
  const summary = [
    { label: 'Actividades', value: counts.agenda },
    { label: 'Retos', value: counts.challenges },
    { label: 'Anuncios', value: counts.announcements },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.overview}>
        <Label tone="lime">CONTENIDO DEL EVENTO</Label>
        <Heading>Resumen editorial</Heading>
        <Body muted>
          La vista de muestra guarda cambios solo en esta sesión. En Firebase, cada sección se publica al guardar.
        </Body>
        <View accessibilityLabel="Resumen de contenido publicado" style={styles.summaryGrid}>
          {summary.map((item) => (
            <View key={item.label} style={styles.summaryCard}>
              <Text style={styles.summaryValue}>{item.value}</Text>
              <Text style={styles.summaryLabel}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>
      <View accessibilityRole="tablist" style={styles.tabs}>
        {tabs.map((tab) => (
          <Pressable
            accessibilityLabel={
              tab.id === 'groups' || tab.id === 'map'
                ? tab.label
                : `${tab.label}, ${counts[tab.id]} ${counts[tab.id] === 1 ? 'elemento' : 'elementos'}`
            }
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === tab.id }}
            key={tab.id}
            onPress={() => setActiveTab(tab.id)}
            style={[styles.tab, activeTab === tab.id && styles.selectedTab]}
          >
            <Text style={[styles.tabLabel, activeTab === tab.id && styles.selectedTabLabel]}>{tab.label}</Text>
            {tab.id !== 'groups' && tab.id !== 'map' ? (
              <View style={[styles.tabCount, activeTab === tab.id && styles.selectedTabCount]}>
                <Text style={[styles.tabCountText, activeTab === tab.id && styles.selectedTabCountText]}>
                  {counts[tab.id]}
                </Text>
              </View>
            ) : null}
          </Pressable>
        ))}
      </View>
      {activeTab === 'agenda' ? (
        <AgendaEditor items={props.content.agenda} onSave={props.onSaveAgenda} />
      ) : activeTab === 'challenges' ? (
        <ChallengeEditor items={props.content.challenges} onSave={props.onSaveChallenges} />
      ) : activeTab === 'announcements' ? (
        <AnnouncementEditor items={props.content.announcements} onSave={props.onSaveAnnouncements} />
      ) : activeTab === 'groups' ? (
        <GroupReviewQueue />
      ) : (
        <AdminMapEditor persisted={props.persisted} />
      )}
    </View>
  );
}

function AgendaEditor({
  items,
  onSave,
}: {
  items: Activity[];
  onSave: (rows: Activity[]) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [place, setPlace] = useState('');
  const [state, setState] = useState<ActivityState>('upcoming');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function save() {
    const cleanTitle = title.trim();
    const cleanTime = time.trim();
    const cleanPlace = place.trim();
    if (!cleanTitle || !/^\d{2}:\d{2}$/.test(cleanTime) || !cleanPlace) {
      setError('Completa título, lugar y hora en formato HH:MM.');
      setMessage('');
      return;
    }

    const id = editingId ?? createRowId('activity');
    const row: Activity = { id, title: cleanTitle, time: cleanTime, place: cleanPlace, state };
    const next = editingId ? items.map((item) => (item.id === editingId ? row : item)) : [...items, row];
    setIsSaving(true);
    setError('');
    setMessage('');
    try {
      await onSave(next);
      setMessage(editingId ? 'Actividad actualizada.' : 'Actividad agregada.');
      resetForm();
    } catch (saveError) {
      setError(messageForError(saveError));
    } finally {
      setIsSaving(false);
    }
  }

  function edit(item: Activity) {
    setEditingId(item.id);
    setTitle(item.title);
    setTime(item.time);
    setPlace(item.place);
    setState(item.state);
    setError('');
    setMessage('');
  }

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setTime('');
    setPlace('');
    setState('upcoming');
  }

  return (
    <View style={styles.editor}>
      <Heading>{editingId ? 'Editar actividad' : 'Agregar actividad'}</Heading>
      <Field label="Actividad" onChangeText={setTitle} placeholder="Nombre de la actividad" value={title} />
      <Field label="Hora (HH:MM)" onChangeText={setTime} placeholder="10:30" value={time} />
      <Field label="Lugar" onChangeText={setPlace} placeholder="Espacio confirmado" value={place} />
      <StatePicker value={state} onChange={setState} />
      <AppButton disabled={isSaving} label={isSaving ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Agregar a agenda'} onPress={() => void save()} />
      {editingId ? <AppButton label="Cancelar edición" onPress={resetForm} variant="secondary" /> : null}
      <SaveFeedback message={message} error={error} />
      <Heading>Actividades actuales</Heading>
      {items.length === 0 ? <StateMessage title="Agenda vacía" message="Agrega la primera actividad confirmada." /> : null}
      {items.map((item) => (
        <Card key={item.id}>
          <Label tone="lime">{item.time}</Label>
          <Heading>{item.title}</Heading>
          <Body muted>{item.place}</Body>
          <AppButton label={`Editar ${item.title}`} onPress={() => edit(item)} variant="secondary" />
        </Card>
      ))}
    </View>
  );
}

function ChallengeEditor({
  items,
  onSave,
}: {
  items: Challenge[];
  onSave: (rows: Challenge[]) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [summary, setSummary] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function save() {
    if (!title.trim() || !category.trim() || !summary.trim()) {
      setError('Completa el título, la categoría y la descripción.');
      setMessage('');
      return;
    }

    const id = editingId ?? createRowId('challenge');
    const row: Challenge = {
      id,
      title: title.trim(),
      category: category.trim(),
      summary: summary.trim(),
    };
    const next = editingId ? items.map((item) => (item.id === editingId ? row : item)) : [...items, row];
    setIsSaving(true);
    setError('');
    setMessage('');
    try {
      await onSave(next);
      setMessage(editingId ? 'Reto actualizado.' : 'Reto agregado.');
      resetForm();
    } catch (saveError) {
      setError(messageForError(saveError));
    } finally {
      setIsSaving(false);
    }
  }

  function edit(item: Challenge) {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setSummary(item.summary);
    setError('');
    setMessage('');
  }

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setCategory('');
    setSummary('');
  }

  return (
    <View style={styles.editor}>
      <Heading>{editingId ? 'Editar reto' : 'Agregar reto'}</Heading>
      <Field label="Nombre del reto" onChangeText={setTitle} placeholder="Nombre confirmado" value={title} />
      <Field label="Categoría" onChangeText={setCategory} placeholder="Categoría" value={category} />
      <Field label="Descripción y reglas" multiline onChangeText={setSummary} placeholder="Contenido confirmado" value={summary} />
      <AppButton disabled={isSaving} label={isSaving ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Agregar reto'} onPress={() => void save()} />
      {editingId ? <AppButton label="Cancelar edición" onPress={resetForm} variant="secondary" /> : null}
      <SaveFeedback message={message} error={error} />
      <Heading>Retos actuales</Heading>
      {items.length === 0 ? <StateMessage title="Sin retos" message="Agrega un reto aprobado por la organización." /> : null}
      {items.map((item) => (
        <Card key={item.id}>
          <Label>{item.category}</Label>
          <Heading>{item.title}</Heading>
          <Body muted>{item.summary}</Body>
          <AppButton label={`Editar ${item.title}`} onPress={() => edit(item)} variant="secondary" />
        </Card>
      ))}
    </View>
  );
}

function AnnouncementEditor({
  items,
  onSave,
}: {
  items: Announcement[];
  onSave: (rows: Announcement[]) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [publishedAt, setPublishedAt] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function save() {
    if (!title.trim() || !body.trim()) {
      setError('Completa el título y el contenido del anuncio.');
      setMessage('');
      return;
    }

    const id = editingId ?? createRowId('announcement');
    const row: Announcement = {
      id,
      title: title.trim(),
      body: body.trim(),
      publishedAt: publishedAt || new Date().toISOString(),
      urgent,
    };
    const next = editingId ? items.map((item) => (item.id === editingId ? row : item)) : [...items, row];
    setIsSaving(true);
    setError('');
    setMessage('');
    try {
      await onSave(next);
      setMessage(editingId ? 'Anuncio actualizado.' : 'Anuncio publicado.');
      resetForm();
    } catch (saveError) {
      setError(messageForError(saveError));
    } finally {
      setIsSaving(false);
    }
  }

  function edit(item: Announcement) {
    setEditingId(item.id);
    setTitle(item.title);
    setBody(item.body);
    setUrgent(item.urgent);
    setPublishedAt(item.publishedAt);
    setError('');
    setMessage('');
  }

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setBody('');
    setUrgent(false);
    setPublishedAt('');
  }

  return (
    <View style={styles.editor}>
      <Heading>{editingId ? 'Editar anuncio' : 'Publicar anuncio'}</Heading>
      <Field label="Título" onChangeText={setTitle} placeholder="Título del anuncio" value={title} />
      <Field label="Mensaje" multiline onChangeText={setBody} placeholder="Contenido confirmado" value={body} />
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: urgent }}
        onPress={() => setUrgent((current) => !current)}
        style={styles.checkboxRow}
      >
        <Text style={[styles.checkbox, urgent && styles.checkboxChecked]}>{urgent ? '✓' : ''}</Text>
        <Body>Marcar como urgente</Body>
      </Pressable>
      <AppButton disabled={isSaving} label={isSaving ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Publicar anuncio'} onPress={() => void save()} />
      {editingId ? <AppButton label="Cancelar edición" onPress={resetForm} variant="secondary" /> : null}
      <SaveFeedback message={message} error={error} />
      <Heading>Anuncios actuales</Heading>
      {items.length === 0 ? <StateMessage title="Sin anuncios" message="Agrega un aviso aprobado por la organización." /> : null}
      {items.map((item) => (
        <Card key={item.id}>
          {item.urgent ? <Label tone="lime">URGENTE</Label> : null}
          <Heading>{item.title}</Heading>
          <Body muted>{item.body}</Body>
          <AppButton label={`Editar ${item.title}`} onPress={() => edit(item)} variant="secondary" />
        </Card>
      ))}
    </View>
  );
}

function StatePicker({ value, onChange }: { value: ActivityState; onChange: (value: ActivityState) => void }) {
  const options: { value: ActivityState; label: string }[] = [
    { value: 'upcoming', label: 'Próxima' },
    { value: 'current', label: 'En curso' },
    { value: 'past', label: 'Finalizada' },
  ];

  return (
    <View style={styles.editor}>
      <Body>Estado de la actividad</Body>
      <View style={styles.stateOptions}>
        {options.map((option) => (
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: value === option.value }}
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.stateOption, value === option.value && styles.stateOptionSelected]}
          >
            <Text style={styles.stateOptionText}>{option.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function SaveFeedback({ message, error }: { message: string; error: string }) {
  if (error) return <StateMessage error title="No se guardó" message={error} />;
  if (message) return <StateMessage title="Guardado" message={message} />;
  return null;
}

function createRowId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function messageForError(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado al guardar.';
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.m,
  },
  overview: {
    gap: theme.spacing.s,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.s,
  },
  summaryCard: {
    flexGrow: 1,
    flexBasis: '30%',
    minWidth: 96,
    minHeight: 84,
    justifyContent: 'center',
    gap: theme.spacing.xs,
    padding: theme.spacing.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.control,
    backgroundColor: theme.colors.surface,
  },
  summaryValue: {
    color: theme.colors.lime,
    fontFamily: theme.typography.display,
    fontSize: 24,
  },
  summaryLabel: {
    color: theme.colors.muted,
    fontFamily: theme.typography.label,
    fontSize: 12,
  },
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
  },
  tab: {
    flexGrow: 1,
    flexBasis: 132,
    minHeight: theme.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.s,
    paddingHorizontal: theme.spacing.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.control,
  },
  selectedTab: {
    borderColor: theme.colors.lime,
  },
  tabLabel: {
    color: theme.colors.muted,
    fontFamily: theme.typography.body,
    fontSize: 13,
  },
  selectedTabLabel: {
    color: theme.colors.lime,
  },
  tabCount: {
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xs,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.elevated,
  },
  selectedTabCount: {
    backgroundColor: theme.colors.deepPurple,
  },
  tabCountText: {
    color: theme.colors.muted,
    fontFamily: theme.typography.label,
    fontSize: 12,
  },
  selectedTabCountText: {
    color: theme.colors.text,
  },
  editor: {
    gap: theme.spacing.m,
  },
  checkboxRow: {
    minHeight: theme.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.s,
  },
  checkbox: {
    width: theme.touchTarget,
    height: theme.touchTarget,
    textAlign: 'center',
    textAlignVertical: 'center',
    color: theme.colors.lime,
    fontFamily: theme.typography.label,
    borderWidth: 1,
    borderColor: theme.colors.muted,
    borderRadius: theme.radius.control,
    fontSize: 22,
  },
  checkboxChecked: {
    borderColor: theme.colors.lime,
  },
  stateOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.s,
  },
  stateOption: {
    minHeight: theme.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.control,
  },
  stateOptionSelected: {
    borderColor: theme.colors.lime,
  },
  stateOptionText: {
    color: theme.colors.text,
    fontFamily: theme.typography.body,
    fontSize: 13,
  },
});
