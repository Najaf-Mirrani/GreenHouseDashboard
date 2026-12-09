import type { SetpointChange, SetpointKey } from '@/types';
import { HOUR, MINUTE } from '@/lib/clock';

export interface SetpointDefinition {
  key: SetpointKey;
  label: string;
  help: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  decimals: number;
}

/** Ranges and copy from the Climate Control design. */
export const SETPOINT_DEFINITIONS: readonly SetpointDefinition[] = [
  {
    key: 'dayTemp',
    label: 'Day temperature',
    help: 'Target 07:00–17:00 · ramps over 60 min',
    unit: '°C',
    min: 16,
    max: 26,
    step: 0.5,
    decimals: 1,
  },
  {
    key: 'nightTemp',
    label: 'Night temperature',
    help: 'Target 18:00–06:00 · ramps over 60 min',
    unit: '°C',
    min: 14,
    max: 22,
    step: 0.5,
    decimals: 1,
  },
  {
    key: 'humidityLimit',
    label: 'Humidity limit',
    help: 'Screen gap and vents open above this RH',
    unit: '%',
    min: 70,
    max: 95,
    step: 1,
    decimals: 0,
  },
  {
    key: 'co2Target',
    label: 'CO₂ target',
    help: 'Dosing pauses when vents exceed 25 %',
    unit: 'ppm',
    min: 400,
    max: 1200,
    step: 50,
    decimals: 0,
  },
];

/** Setpoint history shown under "Recent setpoint changes", relative to the demo start. */
export function initialSetpointHistory(now: number): SetpointChange[] {
  const today = new Date(now);
  const at = (daysAgo: number, h: number, m: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(h, m, 0, 0);
    return d.getTime();
  };
  return [
    { id: 'h3', compartmentId: 'c2', summary: 'Night temperature 17.0 °C → 17.5 °C', at: at(0, 8, 12), by: 'M. Jansen' },
    { id: 'h2', compartmentId: 'c2', summary: 'CO₂ target 900 ppm → 800 ppm', at: at(1, 16, 40), by: 'P. de Vries' },
    { id: 'h1', compartmentId: 'c2', summary: 'Humidity limit 88 % → 85 %', at: at(2, 7, 5), by: 'M. Jansen' },
    { id: 'h0', compartmentId: 'c1', summary: 'Day temperature 20.5 °C → 21.0 °C', at: now - 30 * HOUR - 12 * MINUTE, by: 'S. Bakker' },
  ];
}
