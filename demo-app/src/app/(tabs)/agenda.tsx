import { View } from 'react-native';
import { Body, Card, Heading, Label, ScreenFrame, StateMessage } from '../../components/ui';
import { useEventContent } from '../../providers/EventContentProvider';
import { theme } from '../../theme';

export default function AgendaScreen() {
  const status = useEventContent();

  return (
    <ScreenFrame status={status.mode} title="Agenda">
      <Body muted>Consulta la programación cuando la organización la publique.</Body>
      {status.mode === 'loading' ? (
        <StateMessage title="Cargando" message={status.message} />
      ) : status.mode === 'error' ? (
        <StateMessage error title="No se pudo cargar la agenda" message={status.message} />
      ) : status.content.agenda.length === 0 ? (
        <StateMessage title="Agenda pendiente" message="Todavía no hay actividades publicadas." />
      ) : (
        status.content.agenda.map((activity) => (
          <Card key={activity.id} accent={activity.state === 'current'}>
            <View style={{ flexDirection: 'row', gap: theme.spacing.m }}>
              <Body>{activity.time}</Body>
              <View style={{ flex: 1, gap: theme.spacing.s }}>
                {status.mode === 'demo' ? <Label tone="lime">EJEMPLO</Label> : null}
                {activity.state === 'current' ? <Label tone="lime">AHORA</Label> : null}
                <Heading>{activity.title}</Heading>
                <Body muted>{activity.place}</Body>
              </View>
            </View>
          </Card>
        ))
      )}
    </ScreenFrame>
  );
}
