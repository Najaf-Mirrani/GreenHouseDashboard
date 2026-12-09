import type { Alarm, AlarmStatus } from '@/types';
import { alarmDuration } from '@/data/alarmFilters';
import { formatClock, formatDayTime, formatDuration } from '@/lib/format';

export interface AlarmText {
  /** "87 % RH · limit 85 %" */
  detail: string;
  /** "Today 14:20" */
  started: string;
  /** "12 min", "1 h 05 min" */
  duration: string;
  /** "by M. Jansen" / "Acknowledged by P. de Vries" / "Resolved automatically" */
  byline: string | null;
}

/** Display strings for one alarm, shared by the table and the phone list. */
export function alarmText(a: Alarm, now: number): AlarmText {
  let byline: string | null = null;
  if (a.status === 'acknowledged' && a.acknowledgedBy) byline = `by ${a.acknowledgedBy}`;
  else if (a.status === 'resolved') byline = a.acknowledgedBy ? `Acknowledged by ${a.acknowledgedBy}` : (a.resolution ?? null);
  return {
    detail: [a.reading, a.reference].filter(Boolean).join(' · '),
    started: formatDayTime(a.startedAt, now),
    duration: formatDuration(alarmDuration(a, now)),
    byline,
  };
}

/** Timeline entries for the expanded "Details" row. */
export function alarmTimeline(a: Alarm, now: number): Array<{ label: string; value: string }> {
  const items = [{ label: 'Started', value: formatDayTime(a.startedAt, now) }];
  if (a.acknowledgedAt !== undefined) {
    items.push({ label: 'Acknowledged', value: `${formatClock(a.acknowledgedAt)}${a.acknowledgedBy ? ` by ${a.acknowledgedBy}` : ''}` });
  }
  if (a.resolvedAt !== undefined) items.push({ label: 'Resolved', value: `${formatDayTime(a.resolvedAt, now)}${a.resolution ? ` · ${a.resolution.toLowerCase()}` : ''}` });
  items.push({ label: a.status === 'resolved' ? 'Duration' : 'Open for', value: formatDuration(alarmDuration(a, now)) });
  return items;
}

export const STATUS_LABEL: Record<AlarmStatus, string> = {
  active: 'Active',
  acknowledged: 'Acknowledged',
  resolved: 'Resolved',
};
