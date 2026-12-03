import { router, type Href } from 'expo-router';
import { AppButton, Body, Card, Heading, Label, ScreenFrame, StateMessage } from '../../components/ui';
import { MentorSupportPanel } from '../../components/MentorSupportPanel';
import { useEventContent } from '../../providers/EventContentProvider';

export default function AlliesScreen() {
  const status = useEventContent();

  return (
    <ScreenFrame status={status.mode} title="Aliados">
      <Heading>Auspiciantes</Heading>
      {status.mode === 'loading' ? (
        <StateMessage title="Cargando" message={status.message} />
      ) : status.mode === 'error' ? (
        <StateMessage error title="No se pudieron cargar los aliados" message={status.message} />
      ) : status.content.sponsors.length === 0 ? (
        <StateMessage title="Auspiciantes pendientes" message="Todavía no hay marcas publicadas." />
      ) : (
        status.content.sponsors.map((sponsor) => (
          <Card key={sponsor.id}>
            {status.mode === 'demo' ? <Label tone="lime">EJEMPLO</Label> : null}
            <Label>{sponsor.tier}</Label>
            <Heading>{sponsor.name}</Heading>
            <Body muted>{sponsor.detail}</Body>
          </Card>
        ))
      )}
      <Heading>Mentores</Heading>
      {status.mode === 'error' ? null : status.content?.mentors.length === 0 ? (
        <StateMessage title="Mentores pendientes" message="La organización aún no ha publicado perfiles." />
      ) : (
        status.content?.mentors.map((mentor) => (
          <Card key={mentor.id}>
            {status.mode === 'demo' ? <Label tone="lime">EJEMPLO</Label> : null}
            <Heading>{mentor.name}</Heading>
            <Body>{mentor.specialty}</Body>
            <Body muted>{mentor.availability}</Body>
            <MentorSupportPanel mentor={mentor} />
          </Card>
        ))
      )}
      <AppButton
        label="Acceso de mentores"
        onPress={() => router.push('/mentor' as Href)}
        variant="secondary"
      />
    </ScreenFrame>
  );
}
