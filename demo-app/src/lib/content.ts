export type ActivityState = 'past' | 'current' | 'upcoming';

export type Activity = {
  id: string;
  title: string;
  time: string;
  place: string;
  state: ActivityState;
};

export type Challenge = {
  id: string;
  title: string;
  category: string;
  summary: string;
};

export type EventPlace = {
  id: string;
  name: string;
  detail: string;
};

export type Sponsor = {
  id: string;
  name: string;
  tier: string;
  detail: string;
};

export type Mentor = {
  id: string;
  name: string;
  specialty: string;
  availability: string;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  publishedAt: string;
  urgent: boolean;
};

export type EventContent = {
  agenda: Activity[];
  challenges: Challenge[];
  places: EventPlace[];
  sponsors: Sponsor[];
  mentors: Mentor[];
  announcements: Announcement[];
};

export type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

type JsonRecord = Record<string, unknown>;
type RowParser<T> = (row: JsonRecord) => T | null;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredString(row: JsonRecord, key: string): string | null {
  const value = row[key];
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function parseRows<T>(
  document: JsonRecord,
  key: keyof EventContent,
  parseRow: RowParser<T>,
): ParseResult<T[]> {
  const rawRows = document[key];
  if (!Array.isArray(rawRows)) {
    return { ok: false, error: `El campo "${key}" debe ser un arreglo.` };
  }

  const rows: T[] = [];
  for (let index = 0; index < rawRows.length; index += 1) {
    const rawRow = rawRows[index];
    if (!isRecord(rawRow)) {
      return { ok: false, error: `El elemento ${index + 1} de "${key}" no es válido.` };
    }

    const parsedRow = parseRow(rawRow);
    if (parsedRow === null) {
      return { ok: false, error: `Faltan datos válidos en el elemento ${index + 1} de "${key}".` };
    }
    rows.push(parsedRow);
  }

  return { ok: true, value: rows };
}

function parseActivity(row: JsonRecord): Activity | null {
  const id = requiredString(row, 'id');
  const title = requiredString(row, 'title');
  const time = requiredString(row, 'time');
  const place = requiredString(row, 'place');
  const state = row.state;

  if (
    id === null ||
    title === null ||
    time === null ||
    place === null ||
    (state !== 'past' && state !== 'current' && state !== 'upcoming')
  ) {
    return null;
  }

  return { id, title, time, place, state };
}

function parseChallenge(row: JsonRecord): Challenge | null {
  const id = requiredString(row, 'id');
  const title = requiredString(row, 'title');
  const category = requiredString(row, 'category');
  const summary = requiredString(row, 'summary');
  return id === null || title === null || category === null || summary === null
    ? null
    : { id, title, category, summary };
}

function parsePlace(row: JsonRecord): EventPlace | null {
  const id = requiredString(row, 'id');
  const name = requiredString(row, 'name');
  const detail = requiredString(row, 'detail');
  return id === null || name === null || detail === null ? null : { id, name, detail };
}

function parseSponsor(row: JsonRecord): Sponsor | null {
  const id = requiredString(row, 'id');
  const name = requiredString(row, 'name');
  const tier = requiredString(row, 'tier');
  const detail = requiredString(row, 'detail');
  return id === null || name === null || tier === null || detail === null
    ? null
    : { id, name, tier, detail };
}

function parseMentor(row: JsonRecord): Mentor | null {
  const id = requiredString(row, 'id');
  const name = requiredString(row, 'name');
  const specialty = requiredString(row, 'specialty');
  const availability = requiredString(row, 'availability');
  return id === null || name === null || specialty === null || availability === null
    ? null
    : { id, name, specialty, availability };
}

function parseAnnouncement(row: JsonRecord): Announcement | null {
  const id = requiredString(row, 'id');
  const title = requiredString(row, 'title');
  const body = requiredString(row, 'body');
  const publishedAt = requiredString(row, 'publishedAt');
  const urgent = row.urgent;
  return id === null ||
    title === null ||
    body === null ||
    publishedAt === null ||
    typeof urgent !== 'boolean'
    ? null
    : { id, title, body, publishedAt, urgent };
}

export function parseEventContent(value: unknown): ParseResult<EventContent> {
  if (!isRecord(value)) {
    return { ok: false, error: 'El documento del evento no contiene un objeto válido.' };
  }

  const agenda = parseRows(value, 'agenda', parseActivity);
  if (!agenda.ok) return agenda;

  const challenges = parseRows(value, 'challenges', parseChallenge);
  if (!challenges.ok) return challenges;

  const places = parseRows(value, 'places', parsePlace);
  if (!places.ok) return places;

  const sponsors = parseRows(value, 'sponsors', parseSponsor);
  if (!sponsors.ok) return sponsors;

  const mentors = parseRows(value, 'mentors', parseMentor);
  if (!mentors.ok) return mentors;

  const announcements = parseRows(value, 'announcements', parseAnnouncement);
  if (!announcements.ok) return announcements;

  return {
    ok: true,
    value: {
      agenda: agenda.value,
      challenges: challenges.value,
      places: places.value,
      sponsors: sponsors.value,
      mentors: mentors.value,
      announcements: announcements.value,
    },
  };
}
