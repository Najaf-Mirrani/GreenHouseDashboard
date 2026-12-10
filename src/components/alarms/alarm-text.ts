import type { Alarm, AlarmStatus } from '@/types';
import { alarmDuration } from '@/data/alarmFilters';
import { t } from '@/i18n';
import { alarmText } from '@/i18n/labels';
import { formatDayTime, formatDuration } from '@/lib/format';

export interface AlarmRowText {
  /** Alarm title in the current language. */
  title: string;
  /** "87 % RH · limit 85 %" */
  detail: string;
  /** "Today 14:20" */
  started: string;
  /** "12 min", "1 h 05 min" */
  duration: string;
  /** "by M. Jansen" / "Acknowledged by P. de Vries" */
  byline: string | null;
}

/** Display strings for one alarm, shared by the table, the phone list and the location card. */
export function alarmRowText(a: Alarm, now: number): AlarmRowText {
  const text = alarmText(a);
  let byline: string | null = null;
  if (a.status === 'acknowledged' && a.acknowledgedBy) byline = t('alarms:table.by', { name: a.acknowledgedBy });
  else if (a.status === 'resolved' && a.acknowledgedBy) byline = t('alarms:table.acknowledgedBy', { name: a.acknowledgedBy });
  return {
    title: text.title,
    detail: [text.reading, text.reference].filter(Boolean).join(' · '),
    started: formatDayTime(a.startedAt, now),
    duration: formatDuration(alarmDuration(a, now)),
    byline,
  };
}

export const ALARM_STATUSES: readonly AlarmStatus[] = ['active', 'acknowledged', 'resolved'];

/** "Active" / "Actief" */
export const statusLabel = (s: AlarmStatus) => t(`alarms:status.${s}`);
