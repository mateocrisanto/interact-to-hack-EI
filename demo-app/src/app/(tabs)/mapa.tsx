import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Body, Card, Heading, Label, ScreenFrame } from '../../components/ui';
import { campusMapLocations } from '../../lib/campusMap';
import { theme } from '../../theme';

export default function MapScreen() {
  const [selectedId, setSelectedId] = useState<(typeof campusMapLocations)[number]['id']>(
    campusMapLocations[0].id,
  );
  const selectedLocation = campusMapLocations.find((location) => location.id === selectedId);

  return (
    <ScreenFrame status="local" title="Mapa">
      <Label tone="lime">USFQ · CAMPUS CUMBAYÁ</Label>
      <Body muted>
        Esquema interactivo no a escala. La distribución y las rutas son orientativas; confirma las ubicaciones con la USFQ antes de usarlo para navegación.
      </Body>
      <View accessibilityLabel="Mapa esquemático con cinco puntos seleccionables" style={styles.map}>
        {campusMapLocations.map((location, index) => (
          <Pressable
            accessibilityLabel={`${location.name}, punto ${index + 1}`}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedId === location.id }}
            key={location.id}
            onPress={() => setSelectedId(location.id)}
            style={[
              styles.marker,
              {
                left: `${location.x}%`,
                top: `${location.y}%`,
              },
              selectedId === location.id && styles.selectedMarker,
            ]}
          >
            <Text style={styles.markerNumber}>{index + 1}</Text>
          </Pressable>
        ))}
      </View>
      {selectedLocation ? (
        <Card accent>
          <Heading>{selectedLocation.name}</Heading>
          <Body muted>Ubicación orientativa; posición exacta pendiente de validación.</Body>
        </Card>
      ) : null}
      <View style={styles.locationList}>
        {campusMapLocations.map((location, index) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: selectedId === location.id }}
            key={location.id}
            onPress={() => setSelectedId(location.id)}
            style={[styles.locationRow, selectedId === location.id && styles.selectedRow]}
          >
            <View style={styles.listNumber}>
              <Text style={styles.markerNumber}>{index + 1}</Text>
            </View>
            <Text style={styles.locationName}>{location.name}</Text>
          </Pressable>
        ))}
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  map: {
    height: 300,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.elevated,
  },
  marker: {
    position: 'absolute',
    width: theme.touchTarget,
    height: theme.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.purple,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.background,
    transform: [{ translateX: -22 }, { translateY: -22 }],
  },
  selectedMarker: {
    borderColor: theme.colors.lime,
    backgroundColor: theme.colors.surface,
  },
  markerNumber: {
    color: theme.colors.lime,
    fontSize: 15,
    fontWeight: '700',
  },
  locationList: {
    gap: theme.spacing.s,
  },
  locationRow: {
    minHeight: theme.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.m,
    paddingHorizontal: theme.spacing.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.control,
    backgroundColor: theme.colors.surface,
  },
  selectedRow: {
    borderColor: theme.colors.lime,
  },
  listNumber: {
    width: theme.touchTarget,
    height: theme.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationName: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
});
