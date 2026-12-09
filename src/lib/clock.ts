/**
 * Simulated site clock.
 *
 * The design captures the greenhouse at 14:32:05 (humidity alarm, CO₂ warning, vents opening).
 * The demo starts at that moment *today* and then runs in real time, so the first screen matches
 * the design and every value after that is live.
 */
const DEMO_START = { hours: 14, minutes: 32, seconds: 5 };

const loadedAt = Date.now();

const anchor = (() => {
  const d = new Date(loadedAt);
  d.setHours(DEMO_START.hours, DEMO_START.minutes, DEMO_START.seconds, 0);
  return d.getTime();
})();

/** Current time on the simulated site clock, epoch ms. */
export function siteNow(): number {
  return anchor + (Date.now() - loadedAt);
}

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;

/** Hour of day as a float, 0–24, in local time. */
export function hourOfDay(time: number): number {
  const d = new Date(time);
  return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
}

/** Start of the local day containing `time`. */
export function startOfDay(time: number): number {
  const d = new Date(time);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** ISO-8601 week number. */
export function isoWeek(time: number): number {
  const d = new Date(time);
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day + 3);
  const firstThursday = new Date(d.getFullYear(), 0, 4);
  const diff = d.getTime() - firstThursday.getTime();
  return 1 + Math.round((diff / 86_400_000 - 3 + ((firstThursday.getDay() + 6) % 7)) / 7);
}
