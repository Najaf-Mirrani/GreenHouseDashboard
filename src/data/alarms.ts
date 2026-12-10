import type { Alarm } from '@/types';
import { MINUTE } from '@/lib/clock';

/**
 * Alarm log from the Alarms design, placed on today's date so "12 min ago" etc. read correctly
 * against the simulated site clock (which starts at 14:32:05).
 */
export function initialAlarms(now: number): Alarm[] {
  const at = (daysAgo: number, h: number, m: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(h, m, 0, 0);
    return d.getTime();
  };
  const resolved = (start: number, minutes: number) => start + minutes * MINUTE;

  const a2478 = at(0, 11, 42);
  const a2477 = at(0, 10, 15);
  const a2476 = at(0, 9, 3);
  const a2475 = at(0, 5, 48);
  const a2474 = at(1, 22, 10);
  const a2473 = at(1, 13, 30);
  const a2472 = at(1, 7, 55);

  return [
    {
      id: 'A-2481',
      severity: 'alarm',
      title: 'Humidity above 85 %',
      reading: '87 % RH',
      reference: 'limit 85 %',
      compartmentId: 'c2',
      metric: 'humidity',
      status: 'active',
      startedAt: at(0, 14, 20),
      location: { where: 'Sensor box 2B · path 2, bay 3', map: [59.02, 47.01], plan: [28, 41], twin: { x: 59.09, y: 26.75, device: 'Sensor box 2B' } },
    },
    {
      id: 'A-2480',
      severity: 'warning',
      title: 'CO₂ below target',
      reading: '640 ppm',
      reference: 'target 800 ppm',
      compartmentId: 'c2',
      status: 'active',
      startedAt: at(0, 13, 58),
      note: 'dosing paused by vents',
      location: { where: 'CO₂ line · section 2C', map: [63.5, 59.35], plan: [50, 50] },
    },
    {
      id: 'A-2479',
      severity: 'warning',
      title: 'Heating pipe below setpoint',
      reading: '38 °C',
      reference: 'setpoint 45 °C',
      compartmentId: 'c4',
      status: 'acknowledged',
      startedAt: at(0, 13, 27),
      acknowledgedBy: 'M. Jansen',
      acknowledgedAt: at(0, 13, 31),
      location: { where: 'Rail circuit 4 · mixing valve 4', map: [48.45, 73.15], plan: [38, 41], twin: { x: 48.44, y: 45.17, device: 'Rail circuit 4' } },
    },
    {
      id: 'A-2478',
      severity: 'alarm',
      title: 'Vent motor not responding',
      reading: 'Windward section 3B',
      reference: 'no position feedback',
      compartmentId: 'c1',
      status: 'resolved',
      startedAt: a2478,
      resolvedAt: resolved(a2478, 48),
      acknowledgedBy: 'P. de Vries',
      acknowledgedAt: a2478 + 6 * MINUTE,
      location: { where: 'Roof vent motor · windward section 3B', map: [39.1, 33.92], plan: [65, 75] },
    },
    {
      id: 'A-2477',
      severity: 'info',
      title: 'Energy screen gap opened',
      reading: 'Gap 5 % for humidity control',
      reference: '',
      compartmentId: 'c2',
      status: 'resolved',
      startedAt: a2477,
      resolvedAt: resolved(a2477, 130),
      resolution: 'Resolved automatically',
      location: { where: 'Energy screen drive 2', map: [65.06, 43.39], plan: [50, 35] },
    },
    {
      id: 'A-2476',
      severity: 'warning',
      title: 'Drain EC above target',
      reading: '3.4 mS/cm',
      reference: 'target 2.8 mS/cm',
      compartmentId: 'c3',
      status: 'resolved',
      startedAt: a2476,
      resolvedAt: resolved(a2476, 80),
      acknowledgedBy: 'S. Bakker',
      acknowledgedAt: a2476 + 9 * MINUTE,
      location: { where: 'Drain gutter sensor 3 · east end', map: [31.6, 74.03], plan: [95, 92] },
    },
    {
      id: 'A-2475',
      severity: 'alarm',
      title: 'Temperature below 16 °C',
      reading: '15.6 °C',
      reference: 'night setpoint 17.5 °C',
      compartmentId: 'c4',
      status: 'resolved',
      startedAt: a2475,
      resolvedAt: resolved(a2475, 26),
      acknowledgedBy: 'R. Visser',
      acknowledgedAt: a2475 + 3 * MINUTE,
      location: { where: 'Sensor box 4D', map: [52.77, 76.2], plan: [70, 75] },
    },
    {
      id: 'A-2474',
      severity: 'warning',
      title: 'Light sensor reading stale',
      reading: 'No update for 10 min',
      reference: '',
      compartmentId: 'c1',
      status: 'resolved',
      startedAt: a2474,
      resolvedAt: resolved(a2474, 15),
      location: { where: 'PAR sensor on roof · C1', map: [41.94, 24.53], plan: [50, 12] },
    },
    {
      id: 'A-2473',
      severity: 'info',
      title: 'CO₂ dosing paused',
      reading: 'Vents above 25 %',
      reference: '',
      compartmentId: 'c3',
      status: 'resolved',
      startedAt: a2473,
      resolvedAt: resolved(a2473, 100),
      location: { where: 'CO₂ valve 3', map: [25.01, 63.19], plan: [50, 50] },
    },
    {
      id: 'A-2472',
      severity: 'warning',
      title: 'Humidity deficit below 2 g/m³',
      reading: '1.6 g/m³',
      reference: 'minimum 2.0 g/m³',
      compartmentId: 'c2',
      status: 'resolved',
      startedAt: a2472,
      resolvedAt: resolved(a2472, 55),
      acknowledgedBy: 'M. Jansen',
      acknowledgedAt: a2472 + 6 * MINUTE,
      location: { where: 'Sensor box 2D', map: [65.66, 56.02], plan: [70, 76] },
    },
  ];
}
