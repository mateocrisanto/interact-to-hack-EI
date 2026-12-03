import { Body, Card, Heading, Label, ScreenFrame, StateMessage } from '../../components/ui';
import { useEventContent } from '../../providers/EventContentProvider';

export default function MapScreen() {
  const status = useEventContent();

  return (
    <ScreenFrame status={status.mode} title="Mapa">
      <Body muted>La propuesta oficial no incluye un plano ni puntos de interés del campus.</Body>
      {status.mode === 'loading' ? (
        <StateMessage title="Cargando" message={status.message} />
      ) : status.mode === 'error' ? (
        <StateMessage error title="No se pudo cargar el mapa" message={status.message} />
      ) : status.content.places.length === 0 ? (
        <StateMessage
          title="Plano pendiente"
          message="El equipo añadirá el mapa cuando la organización entregue el plano y confirme los espacios."
        />
      ) : (
        status.content.places.map((place, index) => (
          <Card key={place.id}>
            {status.mode === 'demo' ? <Label tone="lime">PUNTO DE MUESTRA</Label> : null}
            <Heading>
              {index + 1}. {place.name}
            </Heading>
            <Body muted>{place.detail}</Body>
          </Card>
        ))
      )}
    </ScreenFrame>
  );
}
