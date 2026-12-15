import type { CampusMapItem } from './campusMap';

const darkMapStyles = [
  { elementType: 'geometry', stylers: [{ color: '#07090f' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#07090f' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#64748b' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.school', elementType: 'geometry', stylers: [{ visibility: 'on' }, { color: '#0d1324' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ visibility: 'on' }, { color: '#09151a' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#141c33' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#1e293b' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#7dd3fc' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#1e1b4b' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#00f5d4' }, { weight: 0.6 }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#040d1a' }] },
];

export function buildCampusMapHtml(
  apiKey: string,
  items: CampusMapItem[],
  selectedId: string,
): string {
  const data = JSON.stringify(items).replace(/</g, '\\u003c');
  const selected = JSON.stringify(selectedId);
  const styles = JSON.stringify(darkMapStyles);
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    html, body, #map { width: 100%; height: 100%; margin: 0; background: #050307; }
    .map-label { background: #0b0612; color: #fff; border: 1px solid #4b4552; border-radius: 10px; padding: 8px 10px; font: 700 12px Arial, sans-serif; box-shadow: 0 8px 24px rgba(0,0,0,.55); }
    .map-label small { display:block; margin-top:2px; color:#a6a3aa; font-size:10px; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const items = ${data};
    const selectedId = ${selected};
    const mapStyles = ${styles};
    function markerIcon(item, active) {
      const size = active ? 54 : 42;
      const color = item.accentColor || '#5CF000';
      const symbol = item.kind === 'challenge' ? '!' : '';
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' +
        '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + (active ? 23 : 18) + '" fill="' + color + '" fill-opacity=".18"/>' +
        '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + (active ? 15 : 12) + '" fill="#050307" stroke="' + color + '" stroke-width="3"/>' +
        '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + (active ? 8 : 6) + '" fill="' + color + '"/>' +
        (symbol ? '<text x="' + (size / 2) + '" y="' + (size / 2 + 4) + '" text-anchor="middle" fill="#050307" font-family="Arial" font-size="11" font-weight="700">' + symbol + '</text>' : '') +
        '</svg>';
      return {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
        scaledSize: new google.maps.Size(size, size),
        anchor: new google.maps.Point(size / 2, size / 2)
      };
    }
    function initMap() {
      const map = new google.maps.Map(document.getElementById('map'), {
        center: { lat: -0.1972, lng: -78.4357 },
        zoom: 17,
        styles: mapStyles,
        mapTypeId: 'roadmap',
        disableDefaultUI: true,
        zoomControl: true,
        gestureHandling: 'greedy'
      });
      const bounds = new google.maps.LatLngBounds();
      const infoWindow = new google.maps.InfoWindow();
      items.forEach((item) => {
        const active = item.id === selectedId;
        const marker = new google.maps.Marker({
          position: item.position,
          map,
          title: item.name,
          icon: markerIcon(item, active),
          zIndex: active ? 1000 : 100
        });
        bounds.extend(marker.getPosition());
        marker.addListener('click', () => {
          const container = document.createElement('div');
          container.className = 'map-label';
          container.textContent = item.name;
          const detail = document.createElement('small');
          detail.textContent = item.kind === 'challenge' ? 'Punto de reto' : 'Sede del evento';
          container.appendChild(detail);
          infoWindow.setContent(container);
          infoWindow.open({ anchor: marker, map });
          window.parent.postMessage({ type: 'I2H_SELECT_MAP_POINT', id: item.id }, '*');
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'I2H_SELECT_MAP_POINT', id: item.id }));
          }
        });
        if (active) {
          const container = document.createElement('div');
          container.className = 'map-label';
          container.textContent = item.name;
          const detail = document.createElement('small');
          detail.textContent = item.kind === 'challenge' ? 'Punto de reto' : 'Sede del evento';
          container.appendChild(detail);
          infoWindow.setContent(container);
          infoWindow.open({ anchor: marker, map });
        }
      });
      if (items.length > 1) map.fitBounds(bounds);
      else if (items.length === 1) map.setCenter(items[0].position);
    }
  </script>
  <script async defer src="https://maps.googleapis.com/maps/api/js?key=${apiKey}&loading=async&callback=initMap"></script>
</body>
</html>`;
}
