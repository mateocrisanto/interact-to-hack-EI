import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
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
  const frameRef = useRef<HTMLIFrameElement>(null);
  const html = useMemo(
    () => (apiKey ? buildCampusMapHtml(apiKey, items, selectedId) : ''),
    [apiKey, items, selectedId],
  );

  useEffect(() => {
    const handleMessage = (message: MessageEvent) => {
      if (
        message.source === frameRef.current?.contentWindow &&
        message.data?.type === 'I2H_SELECT_MAP_POINT' &&
        typeof message.data.id === 'string'
      ) {
        onSelect(message.data.id);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onSelect]);

  if (!apiKey) {
    return (
      <View style={styles.unavailable}>
        <Text style={styles.unavailableText}>El mapa requiere la configuración de Google Maps.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <iframe
        ref={frameRef}
        srcDoc={html}
        style={{ border: 0, width: '100%', height: '100%' }}
        title="Mapa interactivo de Interact2Hack"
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
