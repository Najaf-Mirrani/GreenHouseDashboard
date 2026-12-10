import type { Alarm, AlarmSeverity, AlarmStatus, CompartmentId } from '@/types';
import { HOUR } from '@/lib/clock';
import { formatDuration } from '@/lib/format';

export type TimeRange = '24h' | '7d' | '30d';

export const TIME_RANGES: Record<TimeRange, { label: string; short: string; ms: number }> = {
  '24h': { label: 'Last 24 hours', short: 'last 24 hours', ms: 24 * HOUR },
  '7d': { label: 'Last 7 days', short: 'last 7 days', ms: 7 * 24 * HOUR },
  '30d': { label: 'Last 30 days', short: 'last 30 days', ms: 30 * 24 * HOUR },
};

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

/** Apply every filter except the time range (see `inRange`). */
export function filterAlarms(alarms: readonly Alarm[], f: AlarmFilters): Alarm[] {
  const q = f.query.trim().toLowerCase();
  return alarms.filter(
    (a) =>
      f.severities.includes(a.severity) &&
      (f.compartment === 'all' || a.compartmentId === f.compartment) &&
      (f.status === 'all' || a.status === f.status) &&
      (!q || `${a.id} ${a.title} ${a.reading} ${a.reference} ${a.location?.where ?? ''}`.toLowerCase().includes(q)),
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

const STATUS_WORD: Record<AlarmFilters['status'], string> = {
  all: '',
  active: 'active ',
  acknowledged: 'acknowledged ',
  resolved: 'resolved ',
};

/** Empty-state message, e.g. "There are no active alarms in Compartment 3 in the last 7 days." */
export function emptyMessage(f: AlarmFilters, compartmentNumber: number | null): string {
  const where = compartmentNumber === null ? 'any compartment' : `Compartment ${compartmentNumber}`;
  const q = f.query.trim();
  const matching = q ? ` matching “${q}”` : '';
  const tail = f.status === 'active' ? ' Everything there is running within its limits.' : ' Try another compartment, status or time range.';
  return `There are no ${STATUS_WORD[f.status]}alarms in ${where}${matching} in the ${TIME_RANGES[f.range].short}.${tail}`;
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

/** CSV export of the visible rows. */
export function toCsv(alarms: readonly Alarm[], compartmentNumber: (id: CompartmentId) => number, now: number): string {
  const head = ['ID', 'Severity', 'Alarm', 'Reading', 'Reference', 'Compartment', 'Status', 'Started', 'Duration (min)', 'Acknowledged by'];
  const cell = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = alarms.map((a) => [
    a.id,
    a.severity,
    a.title,
    a.reading,
    a.reference,
    `C${compartmentNumber(a.compartmentId)}`,
    a.status,
    new Date(a.startedAt).toISOString(),
    Math.round(alarmDuration(a, now) / 60_000),
    a.acknowledgedBy ?? '',
  ]);
  return [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}
