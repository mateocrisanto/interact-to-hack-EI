import type { EventContent } from './content';

export const demoContent: EventContent = {
  agenda: [
    {
      id: 'demo-activity-1',
      title: 'Actividad de muestra',
      time: '10:30',
      place: 'Lugar por confirmar',
      state: 'upcoming',
    },
    {
      id: 'demo-activity-2',
      title: 'Siguiente actividad de muestra',
      time: '12:00',
      place: 'Lugar por confirmar',
      state: 'upcoming',
    },
  ],
  challenges: [
    {
      id: 'demo-challenge-1',
      title: 'Reto de muestra',
      category: 'Por confirmar',
      summary: 'Contenido ilustrativo; las reglas oficiales están pendientes.',
    },
  ],
  places: [],
  sponsors: [
    {
      id: 'demo-sponsor-1',
      name: 'Auspiciantes por confirmar',
      tier: 'Muestra',
      detail: 'No es una lista oficial de aliados.',
    },
  ],
  mentors: [
    {
      id: 'demo-mentor-1',
      name: 'Perfil de mentoría de muestra',
      specialty: 'Especialidad por confirmar',
      availability: 'Horario por confirmar',
    },
  ],
  announcements: [
    {
      id: 'demo-announcement-1',
      title: 'Aviso de muestra',
      body: 'Este texto es ilustrativo y no es un anuncio del evento.',
      publishedAt: '2027-02-19T10:00:00-05:00',
      urgent: false,
    },
  ],
};
