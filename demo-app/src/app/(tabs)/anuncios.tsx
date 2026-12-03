import { Body, Card, Heading, Label, ScreenFrame, StateMessage } from '../../components/ui';
import { useEventContent } from '../../providers/EventContentProvider';

export default function AnnouncementsScreen() {
  const status = useEventContent();

  return (
    <ScreenFrame status={status.mode} title="Anuncios">
      <Body muted>Los avisos aparecerán cuando la organización publique contenido.</Body>
      {status.mode === 'loading' ? (
        <StateMessage title="Cargando" message={status.message} />
      ) : status.mode === 'error' ? (
        <StateMessage error title="No se pudieron cargar los anuncios" message={status.message} />
      ) : status.content.announcements.length === 0 ? (
        <StateMessage title="Sin anuncios" message="Todavía no hay anuncios publicados." />
      ) : (
        status.content.announcements.map((announcement) => (
          <Card key={announcement.id} accent={announcement.urgent}>
            {status.mode === 'demo' ? <Label tone="lime">EJEMPLO</Label> : null}
            {announcement.urgent ? <Label tone="lime">URGENTE</Label> : null}
            <Heading>{announcement.title}</Heading>
            <Body>{announcement.body}</Body>
            <Body muted>{announcement.publishedAt}</Body>
          </Card>
        ))
      )}
    </ScreenFrame>
  );
}
