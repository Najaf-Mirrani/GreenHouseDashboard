import type { CompartmentId, Reading, Setpoints, Status } from '@/types';
import type { CompartmentClimate } from '@/hooks/useLiveClimate';
import { hourOfDay, startOfDay } from '@/lib/clock';
import { formatDuration, formatNumber, withUnit } from '@/lib/format';
import { actuatorsFor } from './actuators';
import { HISTORY_STEP, assess, isDosingPeriod, lampPar } from './climate';

/** One tile in the "Current conditions" grid. */
export interface ConditionTile {
  id: string;
  label: string;
  value: string;
  unit: string;
  note: string;
  /** Only measurements with a setpoint carry a status. */
  status?: Status;
}

/* Psychrometrics (Magnus formula), good to ~0.1 °C in greenhouse ranges. */

/** Saturation vapour pressure in kPa. */
const saturationPressure = (t: number) => 0.6108 * Math.exp((17.27 * t) / (t + 237.3));

/** Vapour pressure deficit in kPa. */
export const vpd = (t: number, rh: number) => saturationPressure(t) * (1 - rh / 100);

/** Humidity deficit in g/m³: how much more water the air can hold. */
export const humidityDeficit = (t: number, rh: number) => ((2165 * saturationPressure(t)) / (t + 273.15)) * (1 - rh / 100);

/** Dew point in °C. */
export function dewPoint(t: number, rh: number): number {
  const g = Math.log(Math.max(rh, 1) / 100) + (17.27 * t) / (t + 237.3);
  return (237.3 * g) / (17.27 - g);
}

/** Daily light integral so far today in mol/m², from the 5-minute history. */
export function lightSumToday(history: readonly Reading[], now: number): number {
  const from = startOfDay(now);
  const seconds = HISTORY_STEP / 1000;
  return history.filter((r) => r.time >= from).reduce((sum, r) => sum + (r.light * seconds) / 1e6, 0);
}

/** How long a reading has been above `limit`, counting back from the newest point. */
export function timeAbove(history: readonly Reading[], current: Reading, key: 'humidity', limit: number): number {
  let since = current.time;
  for (let i = history.length - 1; i >= 0; i--) {
    const r = history[i];
    if (!r || r[key] <= limit) break;
    since = r.time;
  }
  return current.time - since;
}

const LIGHT_GOAL: Record<CompartmentId, number> = { c1: 18, c2: 18, c3: 20, c4: 14 };
const PIPE: Record<CompartmentId, { measured: number; setpoint: number }> = {
  c1: { measured: 41, setpoint: 42 },
  c2: { measured: 42, setpoint: 45 },
  c3: { measured: 48, setpoint: 50 },
  c4: { measured: 38, setpoint: 45 },
};
/** Plant heads run a little cooler than the air under the screen. */
const PLANT_HEAD_OFFSET = -0.5;

const n = formatNumber;

/**
 * The twelve tiles of the Climate Control "Current conditions" card.
 * `humidityAlarmSince`: start of the open humidity alarm, so the tile and the alarm list agree.
 */
export function buildConditions(
  id: CompartmentId,
  climate: CompartmentClimate,
  sp: Setpoints,
  humidityAlarmSince?: number,
): ConditionTile[] {
  const { current: r, history } = climate;
  const t = r.temperature;
  const rh = r.humidity;
  const dew = dewPoint(t, rh);
  const head = t + PLANT_HEAD_OFFSET;
  const deficit = humidityDeficit(t, rh);
  const pressure = vpd(t, rh);
  const [screen, , lee, wind] = actuatorsFor(id, r).map((a) => a.position);
  const temp = assess(id, 'temperature', r, sp);
  const hum = assess(id, 'humidity', r, sp);
  const co2 = assess(id, 'co2', r, sp);
  const lamps = Math.min(lampPar(id, r.time), r.light);
  const humidAlarm = hum.status !== 'normal';
  const dosing = isDosingPeriod(hourOfDay(r.time));

  return [
    {
      id: 'air',
      label: 'Air temperature',
      value: n(t, 1),
      unit: '°C',
      status: temp.status,
      note: temp.reference === null ? 'No target' : `Target ${withUnit(n(temp.reference, 1), '°C')}`,
    },
    {
      id: 'rh',
      label: 'Relative humidity',
      value: n(rh),
      unit: '%',
      status: hum.status,
      note: humidAlarm
        ? `Above limit ${withUnit(n(sp.humidityLimit), '%')} · ${formatDuration(humidityAlarmSince === undefined ? timeAbove(history, r, 'humidity', sp.humidityLimit) : r.time - humidityAlarmSince)}`
        : `Limit ${withUnit(n(sp.humidityLimit), '%')}`,
    },
    { id: 'hd', label: 'Humidity deficit', value: n(deficit, 1), unit: 'g/m³', note: deficit < 2 ? 'Below minimum 2.0 g/m³' : 'Minimum 2.0 g/m³' },
    { id: 'vpd', label: 'VPD', value: n(pressure, 2), unit: 'kPa', note: pressure < 0.45 ? 'Low transpiration' : pressure > 1.2 ? 'High transpiration' : 'Good transpiration' },
    {
      id: 'co2',
      label: 'CO₂',
      value: n(r.co2),
      unit: 'ppm',
      status: co2.status,
      note: !dosing ? 'Dosing off · night' : co2.status === 'normal' ? `Target ${n(sp.co2Target)} · dosing` : `Target ${n(sp.co2Target)} · dosing paused`,
    },
    {
      id: 'par',
      label: 'PAR at crop',
      value: n(r.light),
      unit: 'µmol/m²/s',
      note: lamps > 0 ? `LED ${n(lamps)} + sun ${n(r.light - lamps)}` : r.light > 0 ? 'Sun only' : 'Dark period',
    },
    { id: 'dli', label: 'Light sum today', value: n(lightSumToday(history, r.time), 1), unit: 'mol/m²', note: `Day goal ${n(LIGHT_GOAL[id])} mol/m²` },
    { id: 'head', label: 'Plant head temp.', value: n(head, 1), unit: '°C', note: `${withUnit(n(head - dew, 1), '°C')} above dew point` },
    { id: 'dew', label: 'Dew point', value: n(dew, 1), unit: '°C', note: head - dew < 1 ? 'Condensation risk high' : 'Condensation risk low' },
    {
      id: 'pipe',
      label: 'Heating pipe (rail)',
      value: n(PIPE[id].measured),
      unit: '°C',
      note: `Setpoint ${withUnit(n(PIPE[id].setpoint), '°C')}`,
    },
    {
      id: 'vents',
      label: 'Vents lee / wind',
      value: `${n(lee ?? 0)} / ${n(wind ?? 0)}`,
      unit: '%',
      note: (lee ?? 0) < 1 ? 'Closed' : humidAlarm ? 'Opening for humidity' : 'Opening for temperature',
    },
    {
      id: 'screen',
      label: 'Energy screen',
      value: n(screen ?? 0),
      unit: '% closed',
      note: humidAlarm ? 'Gapped for humidity' : 'Saving energy',
    },
  ];
}
