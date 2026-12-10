/**
 * Display labels for domain values. Data keeps stable English identifiers (crop names, metric
 * keys, alarm ids); these helpers turn them into text in the current language.
 * Call them at render time, never at module load.
 */
import type { Alarm, AlarmSeverity, Compartment, MetricKey, Status } from '@/types';
import { i18n } from './index';

/** Look up a key that is built at runtime; falls back to the given English text. */
export function lookup(key: string, fallback: string, options: Record<string, unknown> = {}): string {
  return i18n.t(key as never, { ...options, defaultValue: fallback } as never) as unknown as string;
}

export const statusWord = (status: Status) => i18n.t(`status.${status}`);
/** Short status word for narrow badges (Dutch "Waarsch."). */
export const statusShortWord = (status: Status) => i18n.t(`statusShort.${status}`);
export const severityWord = (severity: AlarmSeverity) => i18n.t(`severity.${severity}`);
export const metricLabel = (key: MetricKey) => i18n.t(`metrics.${key}`);
export const cropName = (crop: string) => lookup(`common:crops.${crop}`, crop);
/** "Compartment 2" / "Afdeling 2" */
export const compartmentName = (c: Pick<Compartment, 'number'>) => i18n.t('compartment', { number: c.number });
/** "C2 · Tomato" */
export const compartmentLabel = (c: Pick<Compartment, 'number' | 'crop'>) => `C${c.number} · ${cropName(c.crop)}`;

/**
 * Alarm text in the current language. Translations live in the alarms namespace under
 * `items.<alarm id>.<field>`; anything without a translation shows the English data.
 */
export function alarmText(alarm: Alarm) {
  const f = (field: string, english: string | undefined) =>
    english === undefined ? undefined : lookup(`alarms:items.${alarm.id}.${field}`, english);
  return {
    title: f('title', alarm.title) as string,
    reading: f('reading', alarm.reading) as string,
    reference: f('reference', alarm.reference) as string,
    where: f('where', alarm.location?.where),
    device: f('device', alarm.location?.twin?.device),
    note: f('note', alarm.note),
    resolution: f('resolution', alarm.resolution),
  };
}
