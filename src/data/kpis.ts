import type { CompartmentId, MetricKey, Reading, Setpoints } from '@/types';
import type { CompartmentClimate } from '@/hooks/useLiveClimate';
import { METRIC_ORDER } from './metrics';
import { assess, type Assessment } from './climate';

export interface Kpi {
  metric: MetricKey;
  value: number;
  /** Change over the last hour. */
  delta: number;
  assessment: Assessment;
  /** Values for the 24 h sparkline, oldest first. */
  spark: number[];
}

export function buildKpi(id: CompartmentId, metric: MetricKey, climate: CompartmentClimate, sp: Setpoints): Kpi {
  return {
    metric,
    value: climate.current[metric],
    delta: climate.current[metric] - climate.hourAgo[metric],
    assessment: assess(id, metric, climate.current, sp),
    spark: climate.history.map((r: Reading) => r[metric]),
  };
}

export function buildKpis(id: CompartmentId, climate: CompartmentClimate, sp: Setpoints): Kpi[] {
  return METRIC_ORDER.map((m) => buildKpi(id, m, climate, sp));
}

