import type { MetricKey } from '@/types';
import { t } from '@/i18n';

export interface MetricDefinition {
  key: MetricKey;
  /** Unit as shown next to the KPI value. */
  unit: string;
  /** Shorter unit for limits ("85 %" instead of "85 % RH"). */
  shortUnit: string;
  decimals: number;
}

export const METRICS: Record<MetricKey, MetricDefinition> = {
  temperature: { key: 'temperature', unit: '°C', shortUnit: '°C', decimals: 1 },
  humidity: { key: 'humidity', unit: '% RH', shortUnit: '%', decimals: 0 },
  co2: { key: 'co2', unit: 'ppm', shortUnit: 'ppm', decimals: 0 },
  light: { key: 'light', unit: 'µmol/m²/s', shortUnit: 'µmol', decimals: 0 },
  window: { key: 'window', unit: '%', shortUnit: '%', decimals: 0 },
};

/** Display unit in the current language: "% RH" becomes "% RV" in Dutch. */
export const metricUnit = (key: MetricKey): string => (key === 'humidity' ? t('twin:units.rh') : METRICS[key].unit);

export const METRIC_ORDER: readonly MetricKey[] = ['temperature', 'humidity', 'co2', 'light', 'window'];

/** Series that can be shown in the 24 h chart. */
export const CHART_METRICS: readonly MetricKey[] = ['temperature', 'humidity', 'co2', 'light'];
