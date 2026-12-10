/**
 * Digital twin: everything the twin views need beyond the raw climate data.
 *
 * - Where each compartment sits in the isometric Overview scene (labels, hit areas, tooltips).
 * - A per-compartment summary: status (worst of live readings and open alarms), the one line that
 *   needs attention, and the climate assistant's suggestion.
 * - The setpoint preview model used by Climate control ("what the twin predicts in ~40 min").
 *
 * Positions are percentages of the scene box and come straight from the v2 artboards.
 */
import type { Alarm, AlarmSeverity, Compartment, CompartmentId, MetricKey, Reading, Setpoints, Status } from '@/types';
import type { CompartmentClimate } from '@/hooks/useLiveClimate';
import { hourOfDay } from '@/lib/clock';
import { formatDuration, formatNumber } from '@/lib/format';
import { t } from '@/i18n';
import { alarmText, cropName, metricLabel, statusWord } from '@/i18n/labels';
import { actuatorsFor } from './actuators';
import { assess, worstStatus } from './climate';
import { METRICS, METRIC_ORDER, metricUnit } from './metrics';
import { COMPARTMENTS, SUN } from './site';

/* ------------------------------------------------------------------ */
/* Scene placement (Overview, 3D)                                      */
/* ------------------------------------------------------------------ */

/** Tooltip anchor: horizontal alignment and whether it opens below (dn) or above (up) the label. */
export type TipPlacement = 'c-dn' | 'l-dn' | 'r-dn' | 'c-up' | 'l-up' | 'r-up';

export interface TwinPlacement {
  /** Floating label centre. */
  label: [x: number, y: number];
  /** Top-left of the compartment's hit area (a hexagon, see HIT_SIZE / HIT_CLIP). */
  hit: [x: number, y: number];
  tip: TipPlacement;
  /** Label on the small site map (Alarms). */
  mapLabel: [x: number, y: number];
  /** Grid cell in the 2D plan: row 1 or 3 (row 2 is the corridor), column 1 or 2. */
  plan: { row: 1 | 3; col: 1 | 2 };
}

export const TWIN_PLACEMENT: Record<CompartmentId, TwinPlacement> = {
  c1: { label: [37.95, 26.43], hit: [20.36, 17.0], tip: 'c-dn', mapLabel: [38.0, 27.5], plan: { row: 1, col: 1 } },
  c2: { label: [63.6, 38.17], hit: [46.02, 28.75], tip: 'c-dn', mapLabel: [63.5, 39.1], plan: { row: 1, col: 2 } },
  c3: { label: [24.83, 42.06], hit: [7.25, 32.64], tip: 'l-dn', mapLabel: [25.0, 43.0], plan: { row: 3, col: 1 } },
  c4: { label: [50.48, 53.81], hit: [32.9, 44.38], tip: 'c-up', mapLabel: [50.5, 54.6], plan: { row: 3, col: 2 } },
};

/** Hit areas follow the compartment's isometric outline, so clicks between houses select nothing. */
export const HIT_SIZE: [w: number, h: number] = [35.16, 44.02];
export const HIT_CLIP = 'polygon(0% 28.4%, 29.9% 0%, 100% 25.7%, 100% 71.6%, 70.1% 100%, 0% 74.3%)';

/** Site equipment shown next to the houses. Static in this demo. Labels: `twin:equipment.<key>`. */
export const SITE_EQUIPMENT = {
  heatBuffer: { key: 'heatBuffer', value: '92 °C', at: [86.81, 44.22] as [number, number] },
  co2Tank: { key: 'co2Tank', value: '64 %', at: [75.56, 68.37] as [number, number] },
} as const;

/** "Heat buffer" / "Warmtebuffer" */
export const equipmentLabel = (key: keyof typeof SITE_EQUIPMENT) => t(`twin:equipment.${key}`);

/* ------------------------------------------------------------------ */
/* Day and night                                                       */
/* ------------------------------------------------------------------ */

/** True between sunset and sunrise. The scene follows the site clock, so day and night match real time. */
export function isNight(time: number): boolean {
  const h = hourOfDay(time);
  return h < SUN.rise || h >= SUN.set;
}

/* ------------------------------------------------------------------ */
/* Compartment summary                                                 */
/* ------------------------------------------------------------------ */

const SEVERITY_STATUS: Record<AlarmSeverity, Status> = { alarm: 'alarm', warning: 'warning', info: 'normal' };
const SEVERITY_RANK: Record<AlarmSeverity, number> = { alarm: 2, warning: 1, info: 0 };

/** Unresolved alarms (active or acknowledged) for a compartment, most severe first, then newest. */
export function openAlarmsFor(id: CompartmentId, alarms: readonly Alarm[]): Alarm[] {
  return alarms
    .filter((a) => a.compartmentId === id && a.status !== 'resolved')
    .sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity] || b.startedAt - a.startedAt);
}

/** Overall status: the worst of the live readings and the open alarms (a valve fault is a warning even when the air is fine). */
export function compartmentStatus(id: CompartmentId, climate: CompartmentClimate, sp: Setpoints, alarms: readonly Alarm[]): Status {
  return worstStatus([
    ...METRIC_ORDER.map((m) => assess(id, m, climate.current, sp).status),
    ...openAlarmsFor(id, alarms).map((a) => SEVERITY_STATUS[a.severity]),
  ]);
}

/** What needs attention: the most severe open alarm, else the first metric off target, else nothing. */
function attentionSource(id: CompartmentId, climate: CompartmentClimate, sp: Setpoints, alarms: readonly Alarm[]) {
  const alarm = openAlarmsFor(id, alarms).find((a) => a.severity !== 'info');
  if (alarm) return { alarm };
  const off = METRIC_ORDER.find((m) => assess(id, m, climate.current, sp).status !== 'normal');
  return { off };
}

/** The single line that needs attention, e.g. "Humidity above limit · 12 min". */
export function attentionText(id: CompartmentId, climate: CompartmentClimate, sp: Setpoints, alarms: readonly Alarm[]): string {
  const { alarm: top, off } = attentionSource(id, climate, sp, alarms);
  if (top) {
    if (top.metric) {
      // Alarm titles are English data ("Humidity above 85 %"), so the direction is read from them.
      const key = top.title.includes('below') ? 'twin:reason.below' : 'twin:reason.above';
      return t(key, { metric: t(`twin:reason.metric.${top.metric}`), duration: formatDuration(climate.current.time - top.startedAt) });
    }
    return alarmText(top).title;
  }
  return off ? t('twin:reason.offTarget', { metric: t(`twin:reason.metric.${off}`) }) : t('twin:reason.allWithinLimits');
}

/** One lower-case word for what needs attention ("humidity", "heating", "CO₂"); empty when all is fine. */
export function attentionSubject(id: CompartmentId, climate: CompartmentClimate, sp: Setpoints, alarms: readonly Alarm[]): string {
  const { alarm, off } = attentionSource(id, climate, sp, alarms);
  const metric = alarm ? alarm.metric : off;
  const text = metric ? metricLabel(metric) : alarm ? alarmText(alarm).title : '';
  const first = text.split(' ')[0] ?? '';
  return first.startsWith('CO₂') ? 'CO₂' : first.toLowerCase();
}

export interface AssistantSuggestion {
  title: string;
  body: string;
  /** Call to action; none when nothing needs doing. */
  action?: { label: string; to: string };
}

/**
 * Climate assistant: one suggestion per compartment, based on what is wrong right now.
 * A suggestion never changes anything by itself; it opens the place where the grower decides.
 */
export function suggestionFor(c: Compartment, climate: CompartmentClimate, sp: Setpoints, alarms: readonly Alarm[]): AssistantSuggestion {
  const open = openAlarmsFor(c.id, alarms);
  const humidity = assess(c.id, 'humidity', climate.current, sp);
  if (humidity.status === 'alarm') {
    const suggested = suggestedSetpoints(sp);
    const preview = predictEffect(c.id, climate.current, sp, suggested);
    return {
      title: t('twin:suggestion.humidity.title', { limit: formatNumber(sp.humidityLimit) }),
      body: t('twin:suggestion.humidity.body', {
        limit: formatNumber(suggested.humidityLimit),
        dayTemp: formatNumber(suggested.dayTemp, 1),
        rh: formatNumber(preview.humidity.to),
        // Non-breaking space: "+3 %" never splits at the end of a line.
        gas: preview.gas.text.replace(' ', '\u00a0'),
      }),
      action: { label: t('twin:suggestion.humidity.action'), to: `/climate?compartment=${c.id}&suggestion=humidity` },
    };
  }
  const pipe = open.find((a) => a.title.startsWith('Heating pipe'));
  if (pipe) {
    return {
      title: t('twin:suggestion.valve.title', { number: c.number }),
      body: t('twin:suggestion.valve.body', { number: c.number }),
      action: { label: t('twin:suggestion.valve.action'), to: `/alarms?alarm=${pipe.id}` },
    };
  }
  return {
    title: t('twin:suggestion.none.title'),
    body: c.crop === 'Cucumber' ? t('twin:suggestion.none.cucumber', { time: SUN.setText }) : t('twin:suggestion.none.strategy'),
  };
}

/** The assistant's proposal for a humidity alarm: limit −2 %, day temperature +0.5 °C. */
export function suggestedSetpoints(sp: Setpoints): Setpoints {
  return { ...sp, humidityLimit: sp.humidityLimit - 2, dayTemp: sp.dayTemp + 0.5 };
}

/* ------------------------------------------------------------------ */
/* Setpoint preview                                                    */
/* ------------------------------------------------------------------ */

/** Heating pipe (rail) temperature per compartment, °C. C4's rail is short (valve fault). */
export const PIPE_TEMPERATURE: Record<CompartmentId, number> = { c1: 41, c2: 42, c3: 44, c4: 38 };

/** Dosing pauses once the vents open past this, %. */
export const CO2_VENT_LIMIT = 25;

export interface PredictedValue {
  from: number;
  to: number;
  changed: boolean;
}

export interface Prediction {
  vents: PredictedValue;
  screen: PredictedValue;
  pipe: PredictedValue;
  /** Relative humidity in ~40 minutes. */
  humidity: PredictedValue;
  /** Gas use vs. the current strategy, %. */
  gas: { value: number; text: string };
}

const clampPct = (v: number) => Math.max(0, Math.min(100, v));
const value = (from: number, to: number): PredictedValue => ({ from, to, changed: from !== to });

/**
 * Rule-of-thumb twin model for the preview: a lower humidity limit opens the energy-screen gap and
 * the vents, a higher day temperature warms the pipe rail. Good enough to show direction and size.
 */
export function predictEffect(id: CompartmentId, reading: Reading, saved: Setpoints, draft: Setpoints): Prediction {
  const actuators = actuatorsFor(id, reading);
  const vents0 = Math.round(reading.window);
  const screen0 = actuators.find((a) => a.id === 'energy')?.position ?? 0;
  const pipe0 = PIPE_TEMPERATURE[id];
  const rh0 = Math.round(reading.humidity);

  const dh = saved.humidityLimit - draft.humidityLimit;
  const dt = draft.dayTemp - saved.dayTemp;

  const gas = Math.round(dt * 4 + dh * 0.5);
  return {
    vents: value(vents0, Math.round(clampPct(vents0 + dh * 3.5 + dt * 2))),
    screen: value(screen0, Math.round(clampPct(screen0 - dh * 5))),
    pipe: value(pipe0, Math.round(pipe0 + Math.max(0, dt) * 8)),
    humidity: value(rh0, Math.round(rh0 - dh * 1.2 - dt * 2)),
    gas: { value: gas, text: gas === 0 ? '±0 %' : `${gas > 0 ? '+' : '−'}${Math.abs(gas)} %` },
  };
}

/** "18 %" or "18 % → 26 %". */
export function arrowText(v: PredictedValue, unit: string): string {
  return v.changed ? `${v.from} ${unit} → ${v.to} ${unit}` : `${v.from} ${unit}`;
}

/* ------------------------------------------------------------------ */
/* Labels                                                              */
/* ------------------------------------------------------------------ */

export function compartmentAria(c: Compartment, status: Status, reading: Reading, attention: string): string {
  return t('twin:aria.compartment', {
    number: c.number,
    crop: cropName(c.crop),
    status: statusWord(status),
    temp: formatNumber(reading.temperature, 1),
    rh: formatNumber(reading.humidity),
    co2: formatNumber(reading.co2),
    attention,
  });
}

/** Short text for a metric reading: "21.2 °C", "79 % RH". */
export function metricText(metric: MetricKey, v: number): string {
  return `${formatNumber(v, METRICS[metric].decimals)} ${metricUnit(metric)}`;
}

export const compartmentShort = (id: CompartmentId) => {
  const c = COMPARTMENTS.find((x) => x.id === id);
  return c ? `C${c.number}` : id.toUpperCase();
};

/** The two climate sensor boxes in each compartment (the twin shows them as 2B and 2D). */
export const SENSOR_BOXES: Record<CompartmentId, readonly [string, string]> = {
  c1: ['1A', '1C'],
  c2: ['2B', '2D'],
  c3: ['3A', '3B'],
  c4: ['4A', '4C'],
};
