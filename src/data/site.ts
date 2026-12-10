import type { Compartment, CompartmentId, Setpoints } from '@/types';

export const SITE = {
  name: 'Hoekstra Greenhouses',
  location: 'Site A',
  region: 'Westland',
  areaHa: 4.2,
  controllersOnline: 14,
  controllersTotal: 14,
} as const;

export const CURRENT_USER = {
  name: 'Marieke Jansen',
  short: 'M. Jansen',
  initials: 'MJ',
  role: 'head grower',
} as const;

/** Outside conditions shown in the top bar. Static in this demo. */
export const WEATHER = {
  temperature: 4.2,
  summary: 'Overcast',
  wind: 'SW 18 km/h',
  radiation: '112 W/m²',
} as const;

export const COMPARTMENTS: readonly Compartment[] = [
  { id: 'c1', number: 1, crop: 'Tomato', variety: 'Merlice', week: 49, areaHa: 1.1, plantedOn: { month: 8, day: 14 } },
  { id: 'c2', number: 2, crop: 'Tomato', variety: 'Merlice', week: 49, areaHa: 1.1, plantedOn: { month: 8, day: 14 } },
  { id: 'c3', number: 3, crop: 'Cucumber', variety: 'Hi Jack', week: 49, areaHa: 1.0, plantedOn: { month: 11, day: 2 } },
  { id: 'c4', number: 4, crop: 'Chrysant', variety: 'Baltica', week: 49, areaHa: 1.0, plantedOn: { month: 10, day: 21 } },
];

export const DEFAULT_COMPARTMENT: CompartmentId = 'c2';

export function getCompartment(id: CompartmentId): Compartment {
  const c = COMPARTMENTS.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown compartment ${id}`);
  return c;
}

/** Saved setpoints per compartment at the start of the demo. */
export const INITIAL_SETPOINTS: Record<CompartmentId, Setpoints> = {
  c1: { dayTemp: 21.0, nightTemp: 17.5, humidityLimit: 85, co2Target: 800 },
  c2: { dayTemp: 21.0, nightTemp: 17.5, humidityLimit: 85, co2Target: 800 },
  c3: { dayTemp: 22.5, nightTemp: 19.5, humidityLimit: 88, co2Target: 900 },
  c4: { dayTemp: 19.5, nightTemp: 18.0, humidityLimit: 82, co2Target: 700 },
};

/** Sunrise and sunset at the site today (hours). The twin switches to its night scene in between. */
export const SUN = {
  rise: 8 + 41 / 60,
  set: 16 + 29 / 60,
  riseText: '08:41',
  setText: '16:29',
} as const;

/** Climate autopilot: automatic control within the grower's setpoints. */
export const AUTOPILOT = { on: true, adjustmentsToday: 3 } as const;
