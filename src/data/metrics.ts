import type { MetricKey } from '@/types';

export interface MetricDefinition {
  key: MetricKey;
  label: string;
  /** Unit as shown next to the KPI value. */
  unit: string;
  /** Shorter unit for limits ("85 %" instead of "85 % RH"). */
  shortUnit: string;
  decimals: number;
}

export const METRICS: Record<MetricKey, MetricDefinition> = {
  temperature: { key: 'temperature', label: 'Temperature', unit: '°C', shortUnit: '°C', decimals: 1 },
  humidity: { key: 'humidity', label: 'Humidity', unit: '% RH', shortUnit: '%', decimals: 0 },
  co2: { key: 'co2', label: 'CO₂', unit: 'ppm', shortUnit: 'ppm', decimals: 0 },
  light: { key: 'light', label: 'Light (PAR)', unit: 'µmol/m²/s', shortUnit: 'µmol', decimals: 0 },
  window: { key: 'window', label: 'Window opening', unit: '%', shortUnit: '%', decimals: 0 },
};

export const METRIC_ORDER: readonly MetricKey[] = ['temperature', 'humidity', 'co2', 'light', 'window'];

/** Series that can be shown in the 24 h chart. */
export const CHART_METRICS: readonly MetricKey[] = ['temperature', 'humidity', 'co2', 'light'];
