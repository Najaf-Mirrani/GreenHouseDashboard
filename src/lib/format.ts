/** Formatting helpers. The design uses 24-hour times, a true minus sign and spaced units. */

const MINUS = '−';
/** Non-breaking space keeps a value and its unit on one line. */
const NBSP = String.fromCharCode(160);

const timeFmt = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
const clockFmt = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const weekdayFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

/** "14:32:05" */
export const formatTime = (ms: number) => timeFmt.format(ms);

/** "14:32" */
export const formatClock = (ms: number) => clockFmt.format(ms);

/** Number with fixed decimals and a typographic minus: "−0.2". */
export function formatNumber(value: number, decimals = 0): string {
  const text = Math.abs(value).toFixed(decimals);
  const isZero = Number(text) === 0;
  return value < 0 && !isZero ? `${MINUS}${text}` : text;
}

/** Signed change: "+2", "−0.2", "0". */
export function formatDelta(value: number, decimals = 0): string {
  const text = formatNumber(value, decimals);
  return value > 0 && Number(text) !== 0 ? `+${text}` : text;
}

/** "1 h 05 min", "12 min", "< 1 min" */
export function formatDuration(ms: number): string {
  const totalMinutes = Math.floor(ms / 60_000);
  if (totalMinutes < 1) return '< 1 min';
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m} min`;
  return `${h} h ${String(m).padStart(2, '0')} min`;
}

/** "Today 14:20", "Yesterday 22:10", "Mon 7 Dec 07:05" */
export function formatDayTime(ms: number, now: number): string {
  const day = new Date(ms);
  const today = new Date(now);
  day.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((today.getTime() - day.getTime()) / 86_400_000);
  const clock = formatClock(ms);
  if (diffDays === 0) return `Today ${clock}`;
  if (diffDays === 1) return `Yesterday ${clock}`;
  return `${weekdayFmt.format(ms).replace(',', '')} ${clock}`;
}

/** Value + unit with a non-breaking space: "20.8 °C". */
export function withUnit(value: string, unit: string): string {
  return unit ? value + NBSP + unit : value;
}
