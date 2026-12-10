/**
 * Mock greenhouse climate model.
 *
 * Every measurement is a pure function of (compartment, time): a daily pattern driven by the
 * setpoints, lamps and sun, plus deterministic sensor noise. That keeps the 24 h history stable
 * across reloads, and lets the live hook sample "now" every few seconds without storing state.
 *
 * The scenario for Compartment 2 reproduces the design: at 14:32 humidity is above its limit
 * (alarm), CO₂ dosing is paused because the vents are open (warning) and temperature is on target.
 */
import type { CompartmentId, MetricKey, Reading, Setpoints, Status } from '@/types';
import { HOUR, MINUTE, hourOfDay } from '@/lib/clock';
import { seedFrom, sensorNoise, smoothNoise } from '@/lib/noise';
import { INITIAL_SETPOINTS } from './site';

/* ------------------------------------------------------------------ */
/* Daily patterns                                                      */
/* ------------------------------------------------------------------ */

/** Linear interpolation. */
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Trapezoid 0 → 1 → 0 over hours of the day: rises from `a` to `b`, holds to `c`, falls to `d`. */
function trapezoid(h: number, a: number, b: number, c: number, d: number): number {
  if (h <= a || h >= d) return 0;
  if (h < b) return (h - a) / (b - a);
  if (h <= c) return 1;
  return (d - h) / (d - c);
}

export const DAY_START = 7;
export const DAY_END = 17;
export const NIGHT_START = 18;
export const NIGHT_END = 6;

/** Temperature target for an hour of the day: night until 06:00, 1 h ramp, day 07–17, 1 h ramp. */
export function targetTemperature(h: number, sp: Pick<Setpoints, 'dayTemp' | 'nightTemp'>): number {
  if (h < NIGHT_END || h >= NIGHT_START) return sp.nightTemp;
  if (h < DAY_START) return lerp(sp.nightTemp, sp.dayTemp, h - NIGHT_END);
  if (h <= DAY_END) return sp.dayTemp;
  return lerp(sp.dayTemp, sp.nightTemp, h - DAY_END);
}

/** 0 by day, 1 by night, with the same ramps as the temperature profile. */
function nightFactor(h: number): number {
  return 1 - trapezoid(h, NIGHT_END, DAY_START, DAY_END, NIGHT_START);
}

/** True while CO₂ is dosed (daytime). */
export function isDosingPeriod(h: number): boolean {
  return h >= DAY_START && h < DAY_END;
}

/* ------------------------------------------------------------------ */
/* Scenarios                                                           */
/* ------------------------------------------------------------------ */

interface Scenario {
  tempBiasDay: number;
  tempBiasNight: number;
  humidityBase: number;
  humidityNightRise: number;
  /** Extra RH during a midday event (C2: the humidity alarm). */
  humidityEvent?: { add: number; window: [number, number, number, number] };
  /** CO₂ drop while vents are open (C2: dosing paused). */
  co2Dip?: { to: number; window: [number, number, number, number] };
  /** Constant offset on the daytime CO₂ level (dosing capacity differs per compartment). */
  co2Offset?: number;
  co2Night: number;
  lampsOn?: [number, number];
  lampPar: number;
  solarPeak: number;
  lightTarget: number;
  ventMax: number;
}

const SCENARIOS: Record<CompartmentId, Scenario> = {
  c1: {
    tempBiasDay: 0.1,
    tempBiasNight: 0.05,
    humidityBase: 79,
    humidityNightRise: 4,
    co2Offset: -28,
    co2Night: 440,
    lampsOn: [3.5, 17],
    lampPar: 200,
    solarPeak: 277,
    lightTarget: 450,
    ventMax: 13,
  },
  c2: {
    tempBiasDay: -0.2,
    tempBiasNight: -0.05,
    humidityBase: 80,
    humidityNightRise: 3.5,
    humidityEvent: { add: 7, window: [12.8, 13.8, 16.5, 17.5] },
    co2Dip: { to: 640, window: [13.4, 14.1, 16, 17] },
    co2Night: 430,
    lampsOn: [3.5, 17],
    lampPar: 200,
    solarPeak: 263,
    lightTarget: 450,
    ventMax: 19,
  },
  c3: {
    tempBiasDay: -0.25,
    tempBiasNight: 0.1,
    humidityBase: 82,
    humidityNightRise: 3,
    co2Offset: -76,
    co2Night: 460,
    lampsOn: [3, 17],
    lampPar: 220,
    solarPeak: 235,
    lightTarget: 480,
    ventMax: 6,
  },
  c4: {
    // Heating pipe below setpoint (rail circuit 4): air temperature stays ~0.9 °C under target.
    tempBiasDay: -0.95,
    tempBiasNight: -0.9,
    humidityBase: 74,
    humidityNightRise: 4,
    co2Offset: 67,
    co2Night: 450,
    lampsOn: [7, 16],
    lampPar: 150,
    solarPeak: 299,
    lightTarget: 350,
    // Vents stay shut while the heating is short.
    ventMax: 0,
  },
};

/* ------------------------------------------------------------------ */
/* Sampling                                                            */
/* ------------------------------------------------------------------ */

const SEEDS: Record<CompartmentId, Record<MetricKey, number>> = Object.fromEntries(
  (['c1', 'c2', 'c3', 'c4'] as const).map((id) => [
    id,
    {
      temperature: seedFrom(`${id}:temperature`),
      humidity: seedFrom(`${id}:humidity`),
      co2: seedFrom(`${id}:co2`),
      light: seedFrom(`${id}:light`),
      window: seedFrom(`${id}:window`),
    },
  ]),
) as Record<CompartmentId, Record<MetricKey, number>>;

/** Amplitude of the fast "live" jitter added on top of the slow pattern, per metric. */
const LIVE_JITTER: Record<MetricKey, number> = {
  temperature: 0.08,
  humidity: 0.4,
  co2: 6,
  light: 5,
  window: 0.4,
};

/** PAR from the grow lights (µmol/m²/s) at `time`; the rest of the measured light is sun. */
export function lampPar(id: CompartmentId, time: number): number {
  const s = SCENARIOS[id];
  if (!s.lampsOn) return 0;
  const [on, off] = s.lampsOn;
  return s.lampPar * trapezoid(hourOfDay(time), on, on + 0.15, off, off + 0.15);
}

/**
 * Measured values for a compartment at `time`.
 * Set `live` to add a few-second jitter so the current value visibly updates.
 */
export function sample(id: CompartmentId, time: number, live = false): Reading {
  const s = SCENARIOS[id];
  const seeds = SEEDS[id];
  const sp = INITIAL_SETPOINTS[id];
  const h = hourOfDay(time);
  const slow = (key: MetricKey) => sensorNoise(seeds[key], time, 40 * MINUTE);
  const fast = (key: MetricKey) => (live ? smoothNoise(seeds[key] + 7, time, 8_000) * LIVE_JITTER[key] : 0);

  // Air temperature follows its target with inertia: average of the target over the last 75 min.
  let lagged = 0;
  for (let k = 0; k < 6; k++) lagged += targetTemperature((h - 0.25 * k + 24) % 24, sp) / 6;
  const bias = lerp(s.tempBiasDay, s.tempBiasNight, nightFactor(h));
  const temperature = lagged + bias + slow('temperature') * 0.35 + fast('temperature');

  let humidity = s.humidityBase + s.humidityNightRise * nightFactor(h) + slow('humidity') * 0.6;
  if (s.humidityEvent) humidity += s.humidityEvent.add * trapezoid(h, ...s.humidityEvent.window);
  humidity += fast('humidity');

  const dosing = trapezoid(h, DAY_START - 0.5, DAY_START, DAY_END, DAY_END + 0.5);
  let co2 = lerp(s.co2Night, sp.co2Target + (s.co2Offset ?? 0), dosing) + slow('co2') * 22;
  if (s.co2Dip) co2 = lerp(co2, s.co2Dip.to + slow('co2') * 8, trapezoid(h, ...s.co2Dip.window));
  co2 += fast('co2');

  const lamps = lampPar(id, time);
  const sun = s.solarPeak * Math.max(0, Math.sin((Math.PI * (h - 9.5)) / 7));
  const light = Math.max(0, lamps + sun * (1 + slow('light') * 0.08) + (lamps + sun > 0 ? fast('light') : 0));

  const vent = s.ventMax * trapezoid(h, 11.5, 13, 15.5, 16.5);
  const window = clamp(vent + (vent > 0 ? slow('window') * 1.5 + fast('window') : 0), 0, 100);

  return {
    time,
    temperature,
    humidity: clamp(humidity, 0, 100),
    co2,
    light,
    window,
  };
}

export const HISTORY_STEP = 5 * MINUTE;
export const HISTORY_SPAN = 24 * HOUR;

/** 24 h of 5-minute readings ending at the last full 5-minute slot before `now`. */
export function buildHistory(id: CompartmentId, now: number): Reading[] {
  const last = Math.floor(now / HISTORY_STEP) * HISTORY_STEP;
  const points: Reading[] = [];
  for (let t = last - HISTORY_SPAN; t <= last; t += HISTORY_STEP) points.push(sample(id, t));
  return points;
}

/* ------------------------------------------------------------------ */
/* Status rules                                                        */
/* ------------------------------------------------------------------ */

/** What a KPI is compared against. `null` reference = nothing to compare (e.g. no CO₂ dosing at night). */
export interface Assessment {
  status: Status;
  referenceKind: 'target' | 'limit' | 'calc' | 'off';
  reference: number | null;
}

/** Dead band around the temperature target, °C. */
export const TEMPERATURE_DEAD_BAND = 1.0;

/** Vent opening the climate computer calculates (what "Calc." refers to). */
export function calculatedVent(id: CompartmentId, time: number): number {
  return SCENARIOS[id].ventMax * 0.8 * trapezoid(hourOfDay(time), 11.5, 13, 15.5, 16.5);
}

export function lightTarget(id: CompartmentId): number {
  return SCENARIOS[id].lightTarget;
}

export function assess(id: CompartmentId, metric: MetricKey, reading: Reading, sp: Setpoints): Assessment {
  const h = hourOfDay(reading.time);
  switch (metric) {
    case 'temperature': {
      const target = targetTemperature(h, sp);
      const dev = Math.abs(reading.temperature - target);
      const status: Status = dev > 2.5 ? 'alarm' : dev > TEMPERATURE_DEAD_BAND ? 'warning' : 'normal';
      return { status, referenceKind: 'target', reference: target };
    }
    case 'humidity': {
      const v = reading.humidity;
      const status: Status = v > sp.humidityLimit ? 'alarm' : v > sp.humidityLimit - 1.5 ? 'warning' : 'normal';
      return { status, referenceKind: 'limit', reference: sp.humidityLimit };
    }
    case 'co2': {
      if (!isDosingPeriod(h)) return { status: 'normal', referenceKind: 'off', reference: null };
      const short = sp.co2Target - reading.co2;
      const status: Status = short > 350 ? 'alarm' : short > 100 ? 'warning' : 'normal';
      return { status, referenceKind: 'target', reference: sp.co2Target };
    }
    case 'light': {
      const target = lightTarget(id);
      const lampsExpected = reading.light > 0 || isDosingPeriod(h);
      const status: Status = lampsExpected && reading.light < target * 0.5 && isDosingPeriod(h) ? 'warning' : 'normal';
      return { status, referenceKind: 'target', reference: target };
    }
    case 'window': {
      const calc = calculatedVent(id, reading.time);
      const status: Status = Math.abs(reading.window - calc) > 10 ? 'warning' : 'normal';
      return { status, referenceKind: 'calc', reference: calc };
    }
  }
}

const STATUS_RANK: Record<Status, number> = { normal: 0, warning: 1, alarm: 2 };

export function worstStatus(statuses: Iterable<Status>): Status {
  let worst: Status = 'normal';
  for (const s of statuses) if (STATUS_RANK[s] > STATUS_RANK[worst]) worst = s;
  return worst;
}
