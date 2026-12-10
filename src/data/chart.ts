/**
 * Turns 5-minute readings into what the 24 h chart draws: the measured series, a reference
 * line (target or limit), an optional dead band, night periods and summary statistics.
 * Pure functions, so they are easy to test and cheap to memoise.
 */
import type { MetricKey, Reading, Setpoints } from '@/types';
import { t } from '@/i18n';
import { HOUR, MINUTE, hourOfDay, startOfDay } from '@/lib/clock';
import { NIGHT_END, NIGHT_START, TEMPERATURE_DEAD_BAND, isDosingPeriod, targetTemperature } from './climate';

export type ChartMetric = Exclude<MetricKey, 'window'>;

export interface ChartPoint {
  time: number;
  value: number;
  /** Target or limit; `null` where there is none (e.g. CO₂ outside dosing hours). */
  reference: number | null;
  /** Dead band [low, high], or null. */
  band: [number, number] | null;
}

export interface ChartSeries {
  points: ChartPoint[];
  referenceKind: 'target' | 'limit' | null;
}

const CO2_BAND = 100;

export function buildSeries(metric: ChartMetric, history: Reading[], sp: Setpoints): ChartSeries {
  const points = history.map((r): ChartPoint => {
    const h = hourOfDay(r.time);
    switch (metric) {
      case 'temperature': {
        const t = targetTemperature(h, sp);
        return { time: r.time, value: r.temperature, reference: t, band: [t - TEMPERATURE_DEAD_BAND, t + TEMPERATURE_DEAD_BAND] };
      }
      case 'humidity':
        return { time: r.time, value: r.humidity, reference: sp.humidityLimit, band: null };
      case 'co2': {
        const dosing = isDosingPeriod(h);
        return {
          time: r.time,
          value: r.co2,
          reference: dosing ? sp.co2Target : null,
          band: dosing ? [sp.co2Target - CO2_BAND, sp.co2Target + CO2_BAND] : null,
        };
      }
      case 'light':
        return { time: r.time, value: r.light, reference: null, band: null };
    }
  });
  return { points, referenceKind: metric === 'humidity' ? 'limit' : metric === 'light' ? null : 'target' };
}

/** Night periods (18:00–06:00) that overlap [start, end], clipped to it. */
export function nightPeriods(start: number, end: number): Array<{ from: number; to: number }> {
  const periods: Array<{ from: number; to: number }> = [];
  for (let day = startOfDay(start) - 24 * HOUR; day <= end; day += 24 * HOUR) {
    const from = Math.max(start, day + NIGHT_START * HOUR);
    const to = Math.min(end, day + (24 + NIGHT_END) * HOUR);
    if (to > from) periods.push({ from, to });
  }
  return periods;
}

/** Tick positions every `stepHours`, aligned to the clock (16:00, 20:00, …). */
export function timeTicks(start: number, end: number, stepHours = 4): number[] {
  const ticks: number[] = [];
  const step = stepHours * HOUR;
  const first = startOfDay(start) + Math.ceil((start - startOfDay(start)) / step) * step;
  // Skip a tick that would collide with the "Now" label at the end.
  for (let t = first; t <= end - 45 * MINUTE; t += step) ticks.push(t);
  return ticks;
}

/** A "nice" axis domain and ticks covering the values plus some headroom. */
export function niceScale(values: number[], targetTicks = 5, headroom = 0.12): { domain: [number, number]; ticks: number[] } {
  const lo0 = Math.min(...values);
  const hi0 = Math.max(...values);
  const pad = (hi0 - lo0) * headroom;
  // Keep zero as the floor for values that cannot go negative (light, CO₂).
  const min = lo0 >= 0 && lo0 - pad < 0 ? 0 : lo0 - pad;
  const max = hi0 + pad;
  const span = Math.max(max - min, 1e-6);
  const rough = span / (targetTicks - 1);
  const mag = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * mag >= rough) ?? 10) * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Number(v.toFixed(6)));
  return { domain: [lo, hi], ticks };
}

export interface SeriesSummary {
  average: number;
  min: { value: number; time: number };
  max: { value: number; time: number };
  /** Fourth stat; its meaning depends on the metric. */
  extra: { label: string; value: number; unit: string; decimals: number };
}

export function summarise(metric: ChartMetric, series: ChartSeries): SeriesSummary {
  const pts = series.points;
  const first = pts[0];
  if (!first) throw new Error('Cannot summarise an empty series');
  let sum = 0;
  let min = first;
  let max = first;
  for (const p of pts) {
    sum += p.value;
    if (p.value < min.value) min = p;
    if (p.value > max.value) max = p;
  }
  const share = (pred: (p: ChartPoint) => boolean, of: ChartPoint[] = pts) =>
    of.length ? (of.filter(pred).length / of.length) * 100 : 0;

  let extra: SeriesSummary['extra'];
  switch (metric) {
    case 'temperature':
      extra = {
        label: t('overview:chart.extra.withinDeadBand'),
        value: share((p) => !!p.band && p.value >= p.band[0] && p.value <= p.band[1]),
        unit: t('overview:chart.extra.shareOfTime'),
        decimals: 0,
      };
      break;
    case 'humidity':
      extra = {
        label: t('overview:chart.extra.aboveLimit'),
        value: share((p) => p.reference !== null && p.value > p.reference),
        unit: t('overview:chart.extra.shareOfTime'),
        decimals: 0,
      };
      break;
    case 'co2': {
      const dosing = pts.filter((p) => p.band);
      extra = {
        label: t('overview:chart.extra.onTargetDosing'),
        value: share((p) => !!p.band && p.value >= p.band[0] && p.value <= p.band[1], dosing),
        unit: t('overview:chart.extra.shareOfTime'),
        decimals: 0,
      };
      break;
    }
    case 'light': {
      // Daily light integral: µmol/m²/s × seconds → mol/m².
      const step = pts.length > 1 && pts[1] ? (pts[1].time - first.time) / 1000 : 300;
      const dli = pts.reduce((acc, p) => acc + p.value * step, 0) / 1e6;
      extra = { label: t('overview:chart.extra.lightSum'), value: dli, unit: 'mol/m²', decimals: 1 };
      break;
    }
  }
  return { average: sum / pts.length, min: { value: min.value, time: min.time }, max: { value: max.value, time: max.time }, extra };
}
