export type CampusVenueCategory =
  | 'ALL'
  | 'STAGE'
  | 'XR_MEDIA'
  | 'IOT_HW'
  | 'GAME_DEV'
  | 'CHALLENGE';
export type CampusVenueStatus = 'EN_CURSO' | 'ABIERTO' | 'PROXIMO';
export type CampusMapPointKind = 'venue' | 'challenge';

export type CampusVenue = {
  id: string;
  source: 'static';
  kind: 'venue';
  name: string;
  shortName: string;
  position: { lat: number; lng: number };
  category: Exclude<CampusVenueCategory, 'ALL'>;
  trackTitle: string;
  schedule: string;
  status: CampusVenueStatus;
  occupancy: number;
  capacity: string;
  floor: string;
  description: string;
  highlights: string[];
  accentColor: string;
};

export type CampusMapPoint = {
  id: string;
  source: 'custom';
  kind: CampusMapPointKind;
  name: string;
  shortName: string;
  position: { lat: number; lng: number };
  category: Exclude<CampusVenueCategory, 'ALL'>;
  description: string;
  accentColor: string;
};

export type CampusMapItem = CampusVenue | CampusMapPoint;

export const campusMapCategories: {
  id: CampusVenueCategory;
  label: string;
  color: string;
}[] = [
  { id: 'ALL', label: 'Todos', color: '#5CF000' },
  { id: 'STAGE', label: 'Escenario', color: '#FFD166' },
  { id: 'XR_MEDIA', label: 'XR y medios', color: '#5CF000' },
  { id: 'IOT_HW', label: 'IoT y hardware', color: '#FF70A6' },
  { id: 'GAME_DEV', label: 'Videojuegos', color: '#A46CFB' },
  { id: 'CHALLENGE', label: 'Retos', color: '#FF70A6' },
];

export const campusVenueStatus: Record<
  CampusVenueStatus,
  { label: string; color: string }
> = {
  EN_CURSO: { label: 'En curso', color: '#5CF000' },
  ABIERTO: { label: 'Abierto', color: '#FF70A6' },
  PROXIMO: { label: 'Próximo', color: '#FFD166' },
};

export const campusVenues: CampusVenue[] = [
  {
    id: 'teatro-casa-blanca',
    source: 'static',
    kind: 'venue',
    name: 'Teatro Casa Blanca',
    shortName: 'Casa Blanca',
    position: { lat: -0.19678, lng: -78.43511 },
    category: 'STAGE',
    trackTitle: 'General / Escenario principal',
    schedule: 'Viernes 16:00 · Domingo 15:00',
    status: 'EN_CURSO',
    occupancy: 88,
    capacity: '220 / 250 participantes',
    floor: 'Campus Este · Auditorio principal',
    description:
      'Ceremonia de apertura, keynote y pitch final ante el jurado oficial de Interact2Hack 2027.',
    highlights: ['Keynote oficial', 'Demo stage', 'Premiación'],
    accentColor: '#FFD166',
  },
  {
    id: 'nestlab-hayek',
    source: 'static',
    kind: 'venue',
    name: 'NESTLab y laboratorios de medios interactivos',
    shortName: 'NESTLab Hayek',
    position: { lat: -0.19745, lng: -78.43595 },
    category: 'XR_MEDIA',
    trackTitle: 'Medios interactivos y XR',
    schedule: 'Viernes 18:00 · Domingo 13:30',
    status: 'EN_CURSO',
    occupancy: 82,
    capacity: '70 / 85 participantes',
    floor: 'Edificio Hayek / Da Vinci',
    description:
      'Sede central de desarrollo, prototipado XR/UI, estaciones VR y mentorías técnicas.',
    highlights: ['VR/AR', 'Mentores XR y UI', 'Estaciones de trabajo'],
    accentColor: '#5CF000',
  },
  {
    id: 'edificio-maxwell',
    source: 'static',
    kind: 'venue',
    name: 'Edificio Maxwell',
    shortName: 'Ed. Maxwell',
    position: { lat: -0.19765, lng: -78.43525 },
    category: 'IOT_HW',
    trackTitle: 'Hardware e IoT',
    schedule: 'Viernes 18:30 · Domingo 13:00',
    status: 'ABIERTO',
    occupancy: 76,
    capacity: '68 / 90 participantes',
    floor: 'Laboratorios de ingeniería',
    description:
      'Reto de ingeniería, hardware, IoT y sistemas embebidos con sensores y microcontroladores.',
    highlights: ['ESP32 y sensores', 'Osciloscopios', 'Mentores de electrónica'],
    accentColor: '#FF70A6',
  },
  {
    id: 'teatro-calderon',
    source: 'static',
    kind: 'venue',
    name: 'Teatro Calderón de la Barca',
    shortName: 'Calderón',
    position: { lat: -0.19635, lng: -78.4363 },
    category: 'GAME_DEV',
    trackTitle: 'Desarrollo de videojuegos',
    schedule: 'Viernes 18:30 · Domingo 13:00',
    status: 'ABIERTO',
    occupancy: 79,
    capacity: '95 / 120 participantes',
    floor: 'Sector norte · Campus Cumbayá',
    description:
      'Narrativa digital, game design y audio interactivo con espacio para pruebas de videojuegos.',
    highlights: ['Playtesting', 'Audio espacial', 'Mentores de game design'],
    accentColor: '#A46CFB',
  },
  {
    id: 'hall-espejo',
    source: 'static',
    kind: 'venue',
    name: 'Hall principal Edificio Espejo',
    shortName: 'Hall Espejo',
    position: { lat: -0.19815, lng: -78.43665 },
    category: 'STAGE',
    trackTitle: 'Comunidad y logística',
    schedule: 'Viernes 15:00 · Domingo 18:00',
    status: 'PROXIMO',
    occupancy: 45,
    capacity: 'Zona abierta',
    floor: 'Acceso sur · Explanada',
    description:
      'Networking, alimentación, descanso y registro de equipos durante el evento.',
    highlights: ['Check-in', 'Catering', 'Zona de descanso'],
    accentColor: '#FFD166',
  },
];
