/** Domain types for the GreenHouse dashboard. */

export type CompartmentId = 'c1' | 'c2' | 'c3' | 'c4';

/** Health of a single measurement or a whole compartment. */
export type Status = 'normal' | 'warning' | 'alarm';

export interface Compartment {
  id: CompartmentId;
  /** Number shown in the UI ("C2", "Compartment 2"). */
  number: number;
  crop: string;
  variety: string;
  /** Crop week. */
  week: number;
  areaHa: number;
  plantedOn: { month: number; day: number };
}

/** The five live measurements shown as KPI cards. */
export type MetricKey = 'temperature' | 'humidity' | 'co2' | 'light' | 'window';

/** One sensor sample for a compartment. `time` is epoch milliseconds (simulated site clock). */
export interface Reading extends Record<MetricKey, number> {
  time: number;
}

/** Values the grower can change on the Climate Control page. */
export interface Setpoints {
  /** Day air temperature target, °C (07:00–17:00). */
  dayTemp: number;
  /** Night air temperature target, °C (18:00–06:00). */
  nightTemp: number;
  /** Relative humidity limit, %. Screens gap and vents open above it. */
  humidityLimit: number;
  /** CO₂ dosing target, ppm. */
  co2Target: number;
}

export type SetpointKey = keyof Setpoints;

export interface SetpointChange {
  id: string;
  compartmentId: CompartmentId;
  /** Which setpoint changed, and its old and new value. Text is built at render time. */
  key: SetpointKey;
  from: number;
  to: number;
  at: number;
  by: string;
}

export type AlarmSeverity = 'alarm' | 'warning' | 'info';
export type AlarmStatus = 'active' | 'acknowledged' | 'resolved';

/** Where an alarm is, for the twin, the site map and the 2D plan. Positions are % of each view. */
export interface AlarmLocation {
  /** Human-readable place, e.g. "Sensor box 2B · path 2, bay 3". */
  where: string;
  /** Position on the small site map (Alarms page). */
  map: [x: number, y: number];
  /** Position on the 2D plan tile's mini floor. */
  plan: [x: number, y: number];
  /** Marker on the Overview twin, for alarms the twin draws a stem to. */
  twin?: { x: number; y: number; device: string };
}

export interface Alarm {
  id: string;
  severity: AlarmSeverity;
  /** Short title without location, e.g. "Humidity above 85 %". */
  title: string;
  /** Measured value or what happened, e.g. "87 % RH". */
  reading: string;
  /** What it is compared against, e.g. "limit 85 %". */
  reference: string;
  compartmentId: CompartmentId;
  /** The live measurement this alarm watches, if any. */
  metric?: MetricKey;
  status: AlarmStatus;
  startedAt: number;
  /** Set once resolved; active alarms use the live clock for their duration. */
  resolvedAt?: number;
  acknowledgedBy?: string;
  acknowledgedAt?: number;
  /** Explanatory note for resolved alarms, e.g. "Resolved automatically". */
  resolution?: string;
  location?: AlarmLocation;
  /** Extra context shown in lists, e.g. "dosing paused by vents". */
  note?: string;
}

/** A screen or vent and its position. */
export interface ActuatorState {
  id: string;
  label: string;
  kind: 'screen' | 'vent';
  /** Position 0–100: % closed for screens, % open for vents. */
  position: number;
}
