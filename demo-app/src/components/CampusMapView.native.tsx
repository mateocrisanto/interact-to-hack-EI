import { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import type { CampusMapItem } from '../lib/campusMap';
import { buildCampusMapHtml } from '../lib/campusMapHtml';
import { theme } from '../theme';

export function CampusMapView({
  items,
  selectedId,
  onSelect,
}: {
  items: CampusMapItem[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  const html = useMemo(
    () => (apiKey ? buildCampusMapHtml(apiKey, items, selectedId) : ''),
    [apiKey, items, selectedId],
  );

  if (!apiKey) {
    return (
      <View style={styles.unavailable}>
        <Text style={styles.unavailableText}>El mapa requiere la configuración de Google Maps.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        accessibilityLabel="Mapa interactivo de Interact2Hack"
        originWhitelist={['*']}
        onMessage={(event) => {
          try {
            const message = JSON.parse(event.nativeEvent.data);
            if (message?.type === 'I2H_SELECT_MAP_POINT' && typeof message.id === 'string') {
              onSelect(message.id);
            }
          } catch {
            return;
          }
        }}
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator color={theme.colors.lime} size="large" />
          </View>
        )}
        source={{ html }}
        startInLoadingState
        style={styles.map}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surface,
  },
  map: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  loading: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
  },
  unavailable: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.l,
    backgroundColor: theme.colors.surface,
  },
  unavailableText: {
    color: theme.colors.muted,
    fontFamily: theme.typography.body,
    fontSize: 14,
    textAlign: 'center',
  },
});
