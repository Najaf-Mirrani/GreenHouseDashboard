import type { Alarm, AlarmSeverity, AlarmStatus, CompartmentId } from '@/types';
import { HOUR } from '@/lib/clock';
import { formatDuration } from '@/lib/format';
import { t } from '@/i18n';
import { alarmText, compartmentName } from '@/i18n/labels';

export type TimeRange = '24h' | '7d' | '30d';

export const TIME_RANGES: Record<TimeRange, { ms: number }> = {
  '24h': { ms: 24 * HOUR },
  '7d': { ms: 7 * 24 * HOUR },
  '30d': { ms: 30 * 24 * HOUR },
};

/** "Last 7 days" (select option). */
export const rangeLabel = (r: TimeRange) => t(`alarms:range.label.${r}`);
/** "last 7 days" (inside a sentence). */
export const rangeShort = (r: TimeRange) => t(`alarms:range.short.${r}`);

export const SEVERITIES: readonly AlarmSeverity[] = ['alarm', 'warning', 'info'];

export interface AlarmFilters {
  query: string;
  /** Severities shown; all three by default. */
  severities: readonly AlarmSeverity[];
  compartment: CompartmentId | 'all';
  status: AlarmStatus | 'all';
  range: TimeRange;
}

export const DEFAULT_FILTERS: AlarmFilters = {
  query: '',
  severities: SEVERITIES,
  compartment: 'all',
  status: 'all',
  range: '7d',
};

export function hasActiveFilters(f: AlarmFilters): boolean {
  return f.query.trim() !== '' || f.severities.length !== SEVERITIES.length || f.compartment !== 'all' || f.status !== 'all';
}

/** Alarms that started within the time range, newest first. */
export function inRange(alarms: readonly Alarm[], range: TimeRange, now: number): Alarm[] {
  const from = now - TIME_RANGES[range].ms;
  return alarms.filter((a) => a.startedAt >= from).sort((a, b) => b.startedAt - a.startedAt);
}

/** Text the search box matches: the id plus the alarm text in English and in the current language. */
function searchText(a: Alarm): string {
  const shown = alarmText(a);
  return [a.id, a.title, a.reading, a.reference, a.location?.where, shown.title, shown.reading, shown.reference, shown.where]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

/** Apply every filter except the time range (see `inRange`). */
export function filterAlarms(alarms: readonly Alarm[], f: AlarmFilters): Alarm[] {
  const q = f.query.trim().toLowerCase();
  return alarms.filter(
    (a) =>
      f.severities.includes(a.severity) &&
      (f.compartment === 'all' || a.compartmentId === f.compartment) &&
      (f.status === 'all' || a.status === f.status) &&
      (!q || searchText(a).includes(q)),
  );
}

/** How long an alarm has lasted: until now while open, until resolution once resolved. */
export const alarmDuration = (a: Alarm, now: number) => (a.resolvedAt ?? now) - a.startedAt;

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const hi = sorted[mid] ?? 0;
  return sorted.length % 2 ? hi : ((sorted[mid - 1] ?? hi) + hi) / 2;
}

export interface AlarmSummary {
  active: number;
  acknowledged: number;
  resolved: number;
  /** Median time from start to acknowledgement, e.g. "6 min"; "—" without data. */
  medianAck: string;
}

export function summarise(alarms: readonly Alarm[]): AlarmSummary {
  const ackTimes = alarms.flatMap((a) => (a.acknowledgedAt === undefined ? [] : [a.acknowledgedAt - a.startedAt]));
  const m = median(ackTimes);
  return {
    active: alarms.filter((a) => a.status === 'active').length,
    acknowledged: alarms.filter((a) => a.status === 'acknowledged').length,
    resolved: alarms.filter((a) => a.status === 'resolved').length,
    medianAck: m === null ? '—' : formatDuration(m),
  };
}

export function countBy<K extends string>(alarms: readonly Alarm[], key: (a: Alarm) => K): Partial<Record<K, number>> {
  const out: Partial<Record<K, number>> = {};
  for (const a of alarms) out[key(a)] = (out[key(a)] ?? 0) + 1;
  return out;
}

/** Empty-state message, e.g. "There are no active alarms in Compartment 3 in the last 7 days." */
export function emptyMessage(f: AlarmFilters, compartmentNumber: number | null): string {
  const values = {
    status: f.status === 'all' ? '' : t(`alarms:empty.status.${f.status}`),
    where: compartmentNumber === null ? t('alarms:empty.anyCompartment') : compartmentName({ number: compartmentNumber }),
    query: f.query.trim(),
    range: rangeShort(f.range),
  };
  const sentence = values.query ? t('alarms:empty.sentenceQuery', values) : t('alarms:empty.sentence', values);
  const tail = f.status === 'active' ? t('alarms:empty.tailActive') : t('alarms:empty.tailOther');
  return `${sentence} ${tail}`;
}

/* URL <-> filters, so a filtered view can be bookmarked or shared. */

const isSeverity = (v: string): v is AlarmSeverity => (SEVERITIES as readonly string[]).includes(v);
const isStatus = (v: string | null): v is AlarmStatus => v === 'active' || v === 'acknowledged' || v === 'resolved';
const isCompartment = (v: string | null): v is CompartmentId => v === 'c1' || v === 'c2' || v === 'c3' || v === 'c4';
const isRange = (v: string | null): v is TimeRange => v === '24h' || v === '7d' || v === '30d';

export function filtersFromParams(p: URLSearchParams): AlarmFilters {
  const sev = p.get('severity');
  const comp = p.get('compartment');
  const status = p.get('status');
  const range = p.get('range');
  return {
    query: p.get('q') ?? '',
    severities: sev === null ? SEVERITIES : SEVERITIES.filter((s) => sev.split(',').filter(isSeverity).includes(s)),
    compartment: isCompartment(comp) ? comp : 'all',
    status: isStatus(status) ? status : 'all',
    range: isRange(range) ? range : DEFAULT_FILTERS.range,
  };
}

/** Only non-default values are written, so the plain /alarms URL means "no filters". */
export function filtersToParams(f: AlarmFilters, keep?: URLSearchParams): URLSearchParams {
  const p = new URLSearchParams();
  const alarm = keep?.get('alarm');
  if (alarm) p.set('alarm', alarm);
  if (f.query) p.set('q', f.query);
  if (f.severities.length !== SEVERITIES.length) p.set('severity', f.severities.join(','));
  if (f.compartment !== 'all') p.set('compartment', f.compartment);
  if (f.status !== 'all') p.set('status', f.status);
  if (f.range !== DEFAULT_FILTERS.range) p.set('range', f.range);
  return p;
}

const CSV_COLUMNS = ['id', 'severity', 'alarm', 'reading', 'reference', 'compartment', 'status', 'started', 'duration', 'acknowledgedBy'] as const;

/** CSV export of the visible rows, in the current language. */
export function toCsv(alarms: readonly Alarm[], compartmentNumber: (id: CompartmentId) => number, now: number): string {
  const head = CSV_COLUMNS.map((c) => t(`alarms:csv.head.${c}`));
  const cell = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = alarms.map((a) => {
    const text = alarmText(a);
    return [
      a.id,
      t(`alarms:csv.severity.${a.severity}`),
      text.title,
      text.reading,
      text.reference,
      `C${compartmentNumber(a.compartmentId)}`,
      t(`alarms:csv.status.${a.status}`),
      new Date(a.startedAt).toISOString(),
      Math.round(alarmDuration(a, now) / 60_000),
      a.acknowledgedBy ?? '',
    ];
  });
  return [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}
