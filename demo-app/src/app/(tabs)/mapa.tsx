import { useEffect, useMemo, useState } from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { collection, getDocs, onSnapshot, type DocumentData, type QuerySnapshot } from 'firebase/firestore';
import { AppButton, Body, Card, Heading, Label, ScreenFrame } from '../../components/ui';
import { CampusMapView } from '../../components/CampusMapView';
import {
  campusMapCategories,
  campusVenues,
  campusVenueStatus,
  type CampusMapItem,
  type CampusMapPoint,
  type CampusVenueCategory,
} from '../../lib/campusMap';
import { firestore } from '../../lib/firebase';
import { theme } from '../../theme';

export default function MapScreen() {
  const [selectedCategory, setSelectedCategory] = useState<CampusVenueCategory>('ALL');
  const [selectedVenueId, setSelectedVenueId] = useState(campusVenues[1].id);
  const [customPoints, setCustomPoints] = useState<CampusMapPoint[]>([]);
  const [mapPointError, setMapPointError] = useState('');
  useEffect(() => {
    if (firestore === null) return;
    const applySnapshot = (snapshot: QuerySnapshot<DocumentData>) => {
      setCustomPoints(
        snapshot.docs.flatMap((point): CampusMapPoint[] => {
          const data = point.data();
          if (
            (data.kind !== 'venue' && data.kind !== 'challenge') ||
            !campusMapCategories.some((category) => category.id === data.category) ||
            data.category === 'ALL' ||
            typeof data.name !== 'string' ||
            typeof data.shortName !== 'string' ||
            typeof data.lat !== 'number' ||
            typeof data.lng !== 'number' ||
            typeof data.description !== 'string' ||
            typeof data.accentColor !== 'string'
          ) {
            return [];
          }
          return [{
            id: point.id,
            source: 'custom',
            kind: data.kind,
            name: data.name,
            shortName: data.shortName,
            category: data.category,
            position: { lat: data.lat, lng: data.lng },
            description: data.description,
            accentColor: data.accentColor,
          }];
        }),
      );
      setMapPointError('');
    };
    const pointsCollection = collection(firestore, 'mapPoints');
    void getDocs(pointsCollection)
      .then(applySnapshot)
      .catch(() => setMapPointError('No se pudieron cargar los puntos personalizados.'));
    return onSnapshot(
      pointsCollection,
      applySnapshot,
      () => {
        setCustomPoints([]);
        setMapPointError('No se pudieron cargar los puntos personalizados.');
      },
    );
  }, []);
  const mapItems = useMemo<CampusMapItem[]>(
    () => [...campusVenues, ...customPoints],
    [customPoints],
  );
  const filteredVenues = useMemo(
    () =>
      selectedCategory === 'ALL'
        ? mapItems
        : mapItems.filter((venue) => venue.category === selectedCategory),
    [mapItems, selectedCategory],
  );
  const selectedVenue =
    mapItems.find((venue) => venue.id === selectedVenueId) ?? filteredVenues[0];

  function selectCategory(category: CampusVenueCategory) {
    setSelectedCategory(category);
    const nextVenue =
      category === 'ALL'
        ? mapItems[0]
        : mapItems.find((venue) => venue.category === category);
    if (nextVenue) setSelectedVenueId(nextVenue.id);
  }

  function openDirections(venue: CampusMapItem) {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${venue.position.lat},${venue.position.lng}`;
    void Linking.openURL(url);
  }

  return (
    <ScreenFrame title="Mapa">
      <View style={styles.intro}>
        <View style={styles.introCopy}>
          <Label tone="lime">USFQ · CAMPUS CUMBAYÁ</Label>
          <Heading>Mapa interactivo del evento</Heading>
          <Body muted>
            Selecciona una sede para ubicarla en Google Maps y consultar sus actividades.
          </Body>
        </View>
        <Image
          accessibilityElementsHidden
          importantForAccessibility="no"
          resizeMode="contain"
          source={require('../../../assets/brand/cursor-original.png')}
          style={styles.cursor}
        />
      </View>

      <View accessibilityRole="tablist" style={styles.categories}>
        {campusMapCategories.map((category) => {
          const selected = selectedCategory === category.id;
          const count =
            category.id === 'ALL'
              ? mapItems.length
              : mapItems.filter((venue) => venue.category === category.id).length;
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              key={category.id}
              onPress={() => selectCategory(category.id)}
              style={[
                styles.category,
                selected && { borderColor: category.color, backgroundColor: theme.colors.surface },
              ]}
            >
              <View style={[styles.categoryDot, { backgroundColor: category.color }]} />
              <Text style={[styles.categoryText, selected && { color: category.color }]}>
                {category.label} · {count}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {mapPointError ? <Body muted>{mapPointError}</Body> : null}

      <View style={styles.mapFrame}>
        {selectedVenue ? (
          <CampusMapView
            items={mapItems}
            selectedId={selectedVenue.id}
            onSelect={setSelectedVenueId}
          />
        ) : null}
        {selectedVenue ? (
          <View style={styles.mapBadge}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    selectedVenue.source === 'static'
                      ? campusVenueStatus[selectedVenue.status].color
                      : selectedVenue.accentColor,
                },
              ]}
            />
            <Text style={styles.mapBadgeText}>
              {selectedVenue.source === 'static'
                ? campusVenueStatus[selectedVenue.status].label
                : 'Punto de reto'}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.venueList}>
        {filteredVenues.map((venue) => {
          const selected = venue.id === selectedVenue?.id;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              key={venue.id}
              onPress={() => setSelectedVenueId(venue.id)}
              style={[
                styles.venueButton,
                selected && { borderColor: venue.accentColor },
              ]}
            >
              <View style={[styles.venueDot, { backgroundColor: venue.accentColor }]} />
              <View style={styles.venueButtonCopy}>
                <Text style={styles.venueName}>{venue.shortName}</Text>
                <Text style={styles.venueTrack}>
                  {venue.source === 'static' ? venue.trackTitle : venue.description}
                </Text>
              </View>
              <Text
                style={[
                  styles.venueStatus,
                  {
                    color:
                      venue.source === 'static'
                        ? campusVenueStatus[venue.status].color
                        : venue.accentColor,
                  },
                ]}
              >
                {venue.source === 'static' ? campusVenueStatus[venue.status].label : 'Reto'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {selectedVenue ? (
        <Card accent>
          <View style={styles.venueHeader}>
            <View style={styles.venueHeading}>
              <Heading>{selectedVenue.name}</Heading>
              <Text style={[styles.track, { color: selectedVenue.accentColor }]}>
                {selectedVenue.source === 'static'
                  ? selectedVenue.trackTitle
                  : selectedVenue.kind === 'challenge'
                    ? 'Punto de reto'
                    : 'Sede personalizada'}
              </Text>
            </View>
            <Label tone="lime">
              {selectedVenue.source === 'static'
                ? campusVenueStatus[selectedVenue.status].label
                : 'Punto de reto'}
            </Label>
          </View>
          <Body>{selectedVenue.description}</Body>
          {selectedVenue.source === 'static' ? (
            <>
              <View style={styles.details}>
                <View style={styles.detail}>
                  <Text style={styles.detailLabel}>Horario</Text>
                  <Text style={styles.detailValue}>{selectedVenue.schedule}</Text>
                </View>
                <View style={styles.detail}>
                  <Text style={styles.detailLabel}>Ubicación</Text>
                  <Text style={styles.detailValue}>{selectedVenue.floor}</Text>
                </View>
                <View style={styles.detail}>
                  <Text style={styles.detailLabel}>Ocupación</Text>
                  <Text style={styles.detailValue}>
                    {selectedVenue.occupancy}% · {selectedVenue.capacity}
                  </Text>
                </View>
              </View>
              <View style={styles.highlights}>
                {selectedVenue.highlights.map((highlight) => (
                  <Text key={highlight} style={styles.highlight}>
                    {highlight}
                  </Text>
                ))}
              </View>
            </>
          ) : (
            <Body muted>
              Punto personalizado agregado por la organización. Usa el botón para abrir su ubicación exacta.
            </Body>
          )}
          <AppButton
            label="Cómo llegar con Google Maps"
            onPress={() => openDirections(selectedVenue)}
          />
        </Card>
      ) : null}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  intro: {
    position: 'relative',
    overflow: 'hidden',
  },
  introCopy: {
    gap: theme.spacing.s,
  },
  cursor: {
    position: 'absolute',
    top: -24,
    right: -24,
    width: 132,
    height: 132,
    opacity: 0.08,
    transform: [{ rotate: '-12deg' }],
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.s,
  },
  category: {
    minHeight: theme.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.s,
    paddingHorizontal: theme.spacing.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.pill,
  },
  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: theme.radius.pill,
  },
  categoryText: {
    color: theme.colors.muted,
    fontFamily: theme.typography.body,
    fontSize: 12,
  },
  mapFrame: {
    height: 360,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surface,
  },
  mapBadge: {
    position: 'absolute',
    top: theme.spacing.m,
    left: theme.spacing.m,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.s,
    paddingHorizontal: theme.spacing.m,
    paddingVertical: theme.spacing.s,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.pill,
    backgroundColor: 'rgba(5, 3, 7, 0.88)',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: theme.radius.pill,
  },
  mapBadgeText: {
    color: theme.colors.text,
    fontFamily: theme.typography.label,
    fontSize: 12,
  },
  venueList: {
    gap: theme.spacing.s,
  },
  venueButton: {
    minHeight: theme.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.m,
    padding: theme.spacing.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.control,
    backgroundColor: theme.colors.surface,
  },
  venueDot: {
    width: 12,
    height: 12,
    borderRadius: theme.radius.pill,
  },
  venueButtonCopy: {
    flex: 1,
    gap: 2,
  },
  venueName: {
    color: theme.colors.text,
    fontFamily: theme.typography.body,
    fontSize: 14,
  },
  venueTrack: {
    color: theme.colors.muted,
    fontFamily: theme.typography.body,
    fontSize: 12,
  },
  venueStatus: {
    fontFamily: theme.typography.label,
    fontSize: 11,
  },
  venueHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: theme.spacing.m,
  },
  venueHeading: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  track: {
    fontFamily: theme.typography.label,
    fontSize: 13,
  },
  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.s,
  },
  detail: {
    flexGrow: 1,
    flexBasis: '46%',
    minWidth: 140,
    gap: theme.spacing.xs,
    padding: theme.spacing.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.control,
    backgroundColor: theme.colors.elevated,
  },
  detailLabel: {
    color: theme.colors.muted,
    fontFamily: theme.typography.label,
    fontSize: 11,
  },
  detailValue: {
    color: theme.colors.text,
    fontFamily: theme.typography.body,
    fontSize: 13,
  },
  highlights: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.s,
  },
  highlight: {
    color: theme.colors.lime,
    fontFamily: theme.typography.label,
    fontSize: 11,
    paddingHorizontal: theme.spacing.m,
    paddingVertical: theme.spacing.s,
    borderWidth: 1,
    borderColor: theme.colors.deepPurple,
    borderRadius: theme.radius.pill,
  },
});
