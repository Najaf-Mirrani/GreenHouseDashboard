/**
 * Formatting helpers. The design uses 24-hour times, a true minus sign and spaced units.
 * Output follows the current language (Dutch: decimal comma, Dutch day and month names).
 */
import { i18n, intlLocale } from '@/i18n';

const MINUS = '−';
/** Non-breaking space keeps a value and its unit on one line. */
const NBSP = String.fromCharCode(160);

const formatters = new Map<string, Intl.DateTimeFormat>();
function fmt(kind: 'time' | 'clock' | 'weekday' | 'monthDay'): Intl.DateTimeFormat {
  const locale = intlLocale();
  const key = `${locale}:${kind}`;
  let f = formatters.get(key);
  if (!f) {
    const options: Record<typeof kind, Intl.DateTimeFormatOptions> = {
      time: { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' },
      clock: { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' },
      weekday: { weekday: 'short', day: 'numeric', month: 'short' },
      monthDay: { day: 'numeric', month: 'short' },
    };
    f = new Intl.DateTimeFormat(locale, options[kind]);
    formatters.set(key, f);
  }
  return f;
}

/** Decimal separator for the current language. */
export const decimalSeparator = () => (intlLocale() === 'nl-NL' ? ',' : '.');

/** "14:32:05" */
export const formatTime = (ms: number) => fmt('time').format(ms);

/** "14:32" */
export const formatClock = (ms: number) => fmt('clock').format(ms);

/** "14 Aug" / "14 aug" */
export const formatMonthDay = (month: number, day: number) => fmt('monthDay').format(new Date(2000, month - 1, day)).replace('.', '');

/** Number with fixed decimals and a typographic minus: "−0.2". */
export function formatNumber(value: number, decimals = 0): string {
  const fixed = Math.abs(value).toFixed(decimals);
  const isZero = Number(fixed) === 0;
  const text = decimalSeparator() === '.' ? fixed : fixed.replace('.', decimalSeparator());
  return value < 0 && !isZero ? `${MINUS}${text}` : text;
}

/** Signed change: "+2", "−0.2", "0". */
export function formatDelta(value: number, decimals = 0): string {
  const text = formatNumber(value, decimals);
  return value > 0 && Number(Math.abs(value).toFixed(decimals)) !== 0 ? `+${text}` : text;
}

/** "1 h 05 min", "12 min", "< 1 min" */
export function formatDuration(ms: number): string {
  const totalMinutes = Math.floor(ms / 60_000);
  if (totalMinutes < 1) return i18n.t('duration.lessThanMinute');
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return i18n.t('duration.minutes', { m });
  return i18n.t('duration.hoursMinutes', { h, mm: String(m).padStart(2, '0') });
}

/** "Today 14:20", "Yesterday 22:10", "Mon 7 Dec 07:05" */
export function formatDayTime(ms: number, now: number): string {
  const day = new Date(ms);
  const today = new Date(now);
  day.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((today.getTime() - day.getTime()) / 86_400_000);
  const clock = formatClock(ms);
  if (diffDays === 0) return `${i18n.t('today')} ${clock}`;
  if (diffDays === 1) return `${i18n.t('yesterday')} ${clock}`;
  return `${fmt('weekday').format(ms).replace(/[,.]/g, '')} ${clock}`;
}

/** Value + unit with a non-breaking space: "20.8 °C". */
export function withUnit(value: string, unit: string): string {
  return unit ? value + NBSP + unit : value;
}
