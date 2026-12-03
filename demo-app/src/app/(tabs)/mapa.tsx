import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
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
        Diagrama interactivo, no a escala. Las posiciones son ilustrativas y no indican rutas de navegación; confirma las ubicaciones con la USFQ.
      </Body>
      <View accessibilityLabel="Mapa esquemático con cinco puntos seleccionables" style={styles.map}>
        <Svg
          aria-hidden
          height="100%"
          preserveAspectRatio="none"
          style={StyleSheet.absoluteFill}
          viewBox="0 0 360 300"
          width="100%"
        >
          <Rect fill="#10191B" height="300" width="360" />
          <Path
            d="M-20 244 C42 227 81 206 121 175 S216 145 380 155"
            fill="none"
            stroke="#2B3938"
            strokeLinecap="round"
            strokeWidth="29"
          />
          <Path
            d="M66 -18 C94 48 122 90 177 131 S252 211 287 318"
            fill="none"
            stroke="#34413D"
            strokeLinecap="round"
            strokeWidth="13"
          />
          <Path
            d="M-10 87 C68 103 140 95 205 72 S310 47 370 65"
            fill="none"
            stroke="#263431"
            strokeDasharray="7 8"
            strokeLinecap="round"
            strokeWidth="3"
          />
          <Path
            d="M36 277 C87 249 119 207 167 168 S253 109 335 28"
            fill="none"
            stroke="#43534A"
            strokeDasharray="5 9"
            strokeLinecap="round"
            strokeWidth="2"
          />
          <Rect fill="#20362B" height="54" rx="18" transform="rotate(-13 180 72)" width="134" x="113" y="46" />
          <Rect fill="#1B3028" height="64" rx="21" transform="rotate(10 75 172)" width="91" x="30" y="140" />
          <Rect fill="#1C3028" height="54" rx="18" transform="rotate(-10 285 185)" width="105" x="233" y="158" />
          <Rect fill="#20362B" height="42" rx="15" transform="rotate(12 180 244)" width="116" x="121" y="223" />
          <Rect fill="#27352E" height="39" rx="14" transform="rotate(-7 289 100)" width="102" x="238" y="81" />
        </Svg>
        {campusMapLocations.map((location, index) => (
          <Pressable
            accessibilityLabel={`${location.name}, punto ${index + 1}`}
            accessibilityHint="Selecciona para ver el nombre del lugar"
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
        <Heading>Puntos del mapa</Heading>
        {campusMapLocations.map((location, index) => (
          <Pressable
            accessibilityHint="Selecciona para mostrar este punto en el mapa"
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
    height: 320,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
    backgroundColor: '#10191B',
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
