import { Body, Card, Heading, Label, ScreenFrame, StateMessage } from '../../components/ui';
import { useEventContent } from '../../providers/EventContentProvider';

export default function ChallengesScreen() {
  const status = useEventContent();

  return (
    <ScreenFrame status={status.mode} title="Retos">
      <Body muted>Las descripciones y reglas oficiales están pendientes de validación.</Body>
      {status.mode === 'loading' ? (
        <StateMessage title="Cargando" message={status.message} />
      ) : status.mode === 'error' ? (
        <StateMessage error title="No se pudieron cargar los retos" message={status.message} />
      ) : status.content.challenges.length === 0 ? (
        <StateMessage title="Retos pendientes" message="Todavía no hay retos publicados." />
      ) : (
        status.content.challenges.map((challenge) => (
          <Card key={challenge.id}>
            {status.mode === 'demo' ? <Label tone="lime">EJEMPLO</Label> : null}
            <Label>{challenge.category}</Label>
            <Heading>{challenge.title}</Heading>
            <Body muted>{challenge.summary}</Body>
          </Card>
        ))
      )}
    </ScreenFrame>
  );
}
