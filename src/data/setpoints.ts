import type { SetpointChange, SetpointKey, Setpoints } from '@/types';
import { t } from '@/i18n';
import { HOUR, MINUTE } from '@/lib/clock';
import { formatNumber, withUnit } from '@/lib/format';

export interface SetpointDefinition {
  key: SetpointKey;
  unit: string;
  min: number;
  max: number;
  step: number;
  decimals: number;
}

/** Ranges from the Climate Control design. Labels and help text come from setpointLabel() / setpointHelp(). */
export const SETPOINT_DEFINITIONS: readonly SetpointDefinition[] = [
  { key: 'dayTemp', unit: '°C', min: 16, max: 26, step: 0.5, decimals: 1 },
  { key: 'nightTemp', unit: '°C', min: 14, max: 22, step: 0.5, decimals: 1 },
  { key: 'humidityLimit', unit: '%', min: 70, max: 95, step: 1, decimals: 0 },
  { key: 'co2Target', unit: 'ppm', min: 400, max: 1200, step: 50, decimals: 0 },
];

/** "Day temperature" */
export const setpointLabel = (key: SetpointKey) => t(`climate:setpoints.label.${key}`);
/** The label inside a sentence: "day temperature". */
export const setpointName = (key: SetpointKey) => t(`climate:setpoints.name.${key}`);
/** "Target 07:00–17:00 · ramps over 60 min" */
export const setpointHelp = (key: SetpointKey) => t(`climate:setpoints.help.${key}`);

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
    { id: 'h3', compartmentId: 'c2', key: 'nightTemp', from: 17, to: 17.5, at: at(0, 8, 12), by: 'M. Jansen' },
    { id: 'h2', compartmentId: 'c2', key: 'co2Target', from: 900, to: 800, at: at(1, 16, 40), by: 'P. de Vries' },
    { id: 'h1', compartmentId: 'c2', key: 'humidityLimit', from: 88, to: 85, at: at(2, 7, 5), by: 'M. Jansen' },
    { id: 'h0', compartmentId: 'c1', key: 'dayTemp', from: 20.5, to: 21, at: now - 30 * HOUR - 12 * MINUTE, by: 'S. Bakker' },
  ];
}

export function getSetpointDefinition(key: SetpointKey): SetpointDefinition {
  const def = SETPOINT_DEFINITIONS.find((d) => d.key === key);
  if (!def) throw new Error(`Unknown setpoint ${key}`);
  return def;
}

/** Text for the number field: "21.0", "85", "800" (always a dot; the field is a number input). */
export function formatSetpoint(def: SetpointDefinition, value: number): string {
  return value.toFixed(def.decimals);
}

/** Display text in the current language: "21.0 °C" / "21,0 °C", with a non-breaking space. */
export function formatSetpointWithUnit(def: SetpointDefinition, value: number): string {
  return withUnit(formatNumber(value, def.decimals), def.unit);
}

/** Step size for display: "0.5 °C" / "0,5 °C". */
export const formatStep = (def: SetpointDefinition) => `${formatNumber(def.step, def.step % 1 ? 1 : 0)} ${def.unit}`;

/** Clamp to the allowed range and snap to the step grid. */
export function snapSetpoint(def: SetpointDefinition, value: number): number {
  const clamped = Math.min(def.max, Math.max(def.min, value));
  const snapped = def.min + Math.round((clamped - def.min) / def.step) * def.step;
  return Number(snapped.toFixed(4));
}

/** Range and step check on a number; returns the message, or null when the value is allowed. */
export function validateSetpoint(def: SetpointDefinition, value: number): string | null {
  const name = setpointName(def.key);
  if (!Number.isFinite(value)) return t('climate:setpoints.error.notNumber');
  if (value > def.max) return t('climate:setpoints.error.max', { name, value: formatSetpointWithUnit(def, def.max) });
  if (value < def.min) return t('climate:setpoints.error.min', { name, value: formatSetpointWithUnit(def, def.min) });
  const steps = (value - def.min) / def.step;
  if (Math.abs(steps - Math.round(steps)) > 1e-6) {
    return t('climate:setpoints.error.step', { step: formatNumber(def.step, def.step % 1 ? 1 : 0), unit: def.unit });
  }
  return null;
}

export type SetpointParse = { ok: true; value: number } | { ok: false; error: string };

/** Validate the text typed into a setpoint field (a decimal comma or dot is fine). */
export function parseSetpoint(def: SetpointDefinition, text: string): SetpointParse {
  const trimmed = text.trim().replace(',', '.');
  if (trimmed === '') return { ok: false, error: t('climate:setpoints.error.empty', { name: setpointName(def.key) }) };
  const value = Number(trimmed);
  const error = validateSetpoint(def, value);
  return error === null ? { ok: true, value } : { ok: false, error };
}

/** Rules that involve more than one setpoint. Returns errors keyed by the field to show them on. */
export function crossFieldErrors(values: Partial<Setpoints>): Partial<Record<SetpointKey, string>> {
  const errors: Partial<Record<SetpointKey, string>> = {};
  const { dayTemp, nightTemp } = values;
  if (dayTemp !== undefined && nightTemp !== undefined && nightTemp > dayTemp) {
    errors.nightTemp = t('climate:setpoints.error.nightAboveDay', {
      value: formatSetpointWithUnit(getSetpointDefinition('dayTemp'), dayTemp),
    });
  }
  return errors;
}

export interface SetpointDiff {
  key: SetpointKey;
  label: string;
  from: string;
  to: string;
}

/** Setpoints that differ between saved and draft, in display order. Call at render time. */
export function diffSetpoints(saved: Setpoints, draft: Setpoints): SetpointDiff[] {
  return SETPOINT_DEFINITIONS.filter((def) => Math.abs(saved[def.key] - draft[def.key]) > 1e-9).map((def) => ({
    key: def.key,
    label: setpointLabel(def.key),
    from: formatSetpointWithUnit(def, saved[def.key]),
    to: formatSetpointWithUnit(def, draft[def.key]),
  }));
}

/** Summary line: "Day temperature 21.0 °C → 21.5 °C". */
export const describeDiff = (d: SetpointDiff) => t('climate:setpoints.history', { label: d.label, from: d.from, to: d.to });

/** History line for a stored change, in the current language. */
export function describeChange(change: Pick<SetpointChange, 'key' | 'from' | 'to'>): string {
  const def = getSetpointDefinition(change.key);
  return describeDiff({
    key: change.key,
    label: setpointLabel(change.key),
    from: formatSetpointWithUnit(def, change.from),
    to: formatSetpointWithUnit(def, change.to),
  });
}

/** Short pending-state line, e.g. "2 changes pending"; also announced to screen readers. */
export function pendingLabel(changes: number, errors: number): string {
  if (errors > 0) return t('climate:pending.fix', { count: errors });
  if (changes === 0) return t('climate:pending.none');
  return t('climate:pending.count', { count: changes });
}
