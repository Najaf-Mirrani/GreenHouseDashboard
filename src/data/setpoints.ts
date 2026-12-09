import type { SetpointChange, SetpointKey, Setpoints } from '@/types';
import { HOUR, MINUTE } from '@/lib/clock';
import { formatNumber, withUnit } from '@/lib/format';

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

export function getSetpointDefinition(key: SetpointKey): SetpointDefinition {
  const def = SETPOINT_DEFINITIONS.find((d) => d.key === key);
  if (!def) throw new Error(`Unknown setpoint ${key}`);
  return def;
}

/** "21.0", "85", "800" */
export function formatSetpoint(def: SetpointDefinition, value: number): string {
  return value.toFixed(def.decimals);
}

/** "21.0 °C", with a non-breaking space. */
export function formatSetpointWithUnit(def: SetpointDefinition, value: number): string {
  return withUnit(formatSetpoint(def, value), def.unit);
}

/** Clamp to the allowed range and snap to the step grid. */
export function snapSetpoint(def: SetpointDefinition, value: number): number {
  const clamped = Math.min(def.max, Math.max(def.min, value));
  const snapped = def.min + Math.round((clamped - def.min) / def.step) * def.step;
  return Number(snapped.toFixed(4));
}

export type SetpointParse = { ok: true; value: number } | { ok: false; error: string };

/** Validate the text typed into a setpoint field. */
export function parseSetpoint(def: SetpointDefinition, text: string): SetpointParse {
  const trimmed = text.trim().replace(',', '.');
  if (trimmed === '') return { ok: false, error: `Enter a ${def.label.toLowerCase()}` };
  const value = Number(trimmed);
  if (!Number.isFinite(value)) return { ok: false, error: 'Enter a number' };
  if (value > def.max) return { ok: false, error: `Max. ${def.label.toLowerCase()} is ${formatSetpointWithUnit(def, def.max)}` };
  if (value < def.min) return { ok: false, error: `Min. ${def.label.toLowerCase()} is ${formatSetpointWithUnit(def, def.min)}` };
  const steps = (value - def.min) / def.step;
  if (Math.abs(steps - Math.round(steps)) > 1e-6) {
    return { ok: false, error: `Use steps of ${formatNumber(def.step, def.step % 1 ? 1 : 0)} ${def.unit}` };
  }
  return { ok: true, value };
}

/** Rules that involve more than one setpoint. Returns errors keyed by the field to show them on. */
export function crossFieldErrors(values: Partial<Setpoints>): Partial<Record<SetpointKey, string>> {
  const errors: Partial<Record<SetpointKey, string>> = {};
  const { dayTemp, nightTemp } = values;
  if (dayTemp !== undefined && nightTemp !== undefined && nightTemp > dayTemp) {
    errors.nightTemp = `Night temperature can't be above day temperature (${formatSetpointWithUnit(getSetpointDefinition('dayTemp'), dayTemp)})`;
  }
  return errors;
}

export interface SetpointDiff {
  key: SetpointKey;
  label: string;
  from: string;
  to: string;
}

/** Setpoints that differ between saved and draft, in display order. */
export function diffSetpoints(saved: Setpoints, draft: Setpoints): SetpointDiff[] {
  return SETPOINT_DEFINITIONS.filter((def) => Math.abs(saved[def.key] - draft[def.key]) > 1e-9).map((def) => ({
    key: def.key,
    label: def.label,
    from: formatSetpointWithUnit(def, saved[def.key]),
    to: formatSetpointWithUnit(def, draft[def.key]),
  }));
}

/** History line: "Day temperature 21.0 °C → 21.5 °C". */
export const describeDiff = (d: SetpointDiff) => `${d.label} ${d.from} → ${d.to}`;

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** Short pending-state line, e.g. "2 changes pending"; also announced to screen readers. */
export function pendingLabel(changes: number, errors: number): string {
  if (errors > 0) return `Fix ${errors} ${plural(errors, 'value', 'values')} before applying`;
  if (changes === 0) return 'No pending changes';
  return `${changes} ${plural(changes, 'change', 'changes')} pending`;
}
