import type { AlarmSeverity, Status } from '@/types';

/** Visual tone shared by badges, icons and alarm rows. */
export type Tone = 'ok' | 'warning' | 'alarm' | 'info';

export const statusTone = (s: Status): Tone => (s === 'normal' ? 'ok' : s);
export const severityTone = (s: AlarmSeverity): Tone => s;

export const TONE_LABEL: Record<Tone, string> = {
  ok: 'Normal',
  warning: 'Warning',
  alarm: 'Alarm',
  info: 'Info',
};

/** Text colour for each tone (AA on surface and on the tone's own background). */
export const TONE_TEXT: Record<Tone, string> = {
  ok: 'text-ok',
  warning: 'text-warn',
  alarm: 'text-alarm',
  info: 'text-info',
};

/** Solid colour for icons and lines. */
export const TONE_SOLID: Record<Tone, string> = {
  ok: 'text-ok-solid',
  warning: 'text-warn-solid',
  alarm: 'text-alarm-solid',
  info: 'text-info',
};

/** Background + text pairing for severity tiles. */
export const TONE_SOFT: Record<Tone, string> = {
  ok: 'bg-ok-bg text-ok',
  warning: 'bg-warn-bg text-warn',
  alarm: 'bg-alarm-bg text-alarm',
  info: 'bg-info-bg text-info',
};
