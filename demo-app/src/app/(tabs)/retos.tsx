import { Image, StyleSheet, View } from 'react-native';
import { Body, Card, Heading, Label, ScreenFrame, StateMessage } from '../../components/ui';
import { useEventContent } from '../../providers/EventContentProvider';
import { theme } from '../../theme';

export default function ChallengesScreen() {
  const status = useEventContent();

  return (
    <ScreenFrame title="Retos">
      <Body muted>Las descripciones y reglas oficiales están pendientes de validación.</Body>
      <View style={styles.artStrip}>
        <Image
          accessibilityLabel="Reto de inteligencia artificial"
          resizeMode="contain"
          source={require('../../../assets/brand/senal-ai.png')}
          style={styles.artImage}
        />
        <Image
          accessibilityLabel="Reto de videojuegos"
          resizeMode="contain"
          source={require('../../../assets/brand/senal-videojuegos.png')}
          style={styles.artImage}
        />
      </View>
      {status.mode === 'loading' ? (
        <StateMessage loading title="Cargando" message={status.message} />
      ) : status.mode === 'error' ? (
        <StateMessage error title="No se pudieron cargar los retos" message={status.message} />
      ) : status.content.challenges.length === 0 ? (
        <StateMessage title="Retos pendientes" message="Todavía no hay retos publicados." />
      ) : (
        status.content.challenges.map((challenge, index) => (
          <Card key={challenge.id}>
            {status.mode === 'demo' ? <Label tone="lime">EJEMPLO</Label> : null}
            <Image
              accessibilityElementsHidden
              importantForAccessibility="no"
              resizeMode="contain"
              source={
                index % 2 === 0
                  ? require('../../../assets/brand/senal-ai.png')
                  : require('../../../assets/brand/senal-videojuegos.png')
              }
              style={styles.cardArt}
            />
            <Label>{challenge.category}</Label>
            <Heading>{challenge.title}</Heading>
            <Body muted>{challenge.summary}</Body>
          </Card>
        ))
      )}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  artStrip: {
    flexDirection: 'row',
    gap: theme.spacing.s,
  },
  artImage: {
    flex: 1,
    height: 132,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surface,
  },
  cardArt: {
    width: '100%',
    height: 92,
    borderRadius: theme.radius.control,
    backgroundColor: theme.colors.surface,
  },
});
