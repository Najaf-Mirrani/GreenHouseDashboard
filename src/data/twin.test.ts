import { describe, expect, it } from 'vitest';
import type { Reading } from '@/types';
import { screenBindings, ventBindings } from '@/components/twin/compartment-geometry';
import { INITIAL_SETPOINTS } from './site';
import { arrowText, isNight, predictEffect, suggestedSetpoints } from './twin';

/** Compartment 2 at 14:32 in the design: 20.8 °C, 87 % RH, vents 18 %. */
const C2: Reading = {
  time: new Date(2026, 11, 10, 14, 32).getTime(),
  temperature: 20.8,
  humidity: 87,
  co2: 640,
  light: 410,
  window: 18,
};

describe('digital twin preview model', () => {
  const saved = INITIAL_SETPOINTS.c2;

  it('predicts nothing when no setpoint changes', () => {
    const p = predictEffect('c2', C2, saved, saved);
    expect([p.vents.changed, p.screen.changed, p.pipe.changed, p.humidity.changed]).toEqual([false, false, false, false]);
    expect(p.gas.text).toBe('±0 %');
    expect(arrowText(p.vents, '%')).toBe('18 %');
  });

  it("matches the design for the assistant's humidity suggestion", () => {
    const draft = suggestedSetpoints(saved);
    expect(draft.humidityLimit).toBe(saved.humidityLimit - 2);
    expect(draft.dayTemp).toBe(saved.dayTemp + 0.5);

    const p = predictEffect('c2', C2, saved, draft);
    expect(arrowText(p.vents, '%')).toBe('18 % → 26 %');
    expect(arrowText(p.screen, '%')).toBe('35 % → 25 %');
    expect(arrowText(p.pipe, '°C')).toBe('42 °C → 46 °C');
    expect(p.humidity.to).toBe(84);
    expect(p.gas.text).toBe('+3 %');
  });

  it('keeps actuator positions within 0–100 %', () => {
    const p = predictEffect('c2', C2, saved, { ...saved, humidityLimit: 70 });
    expect(p.vents.to).toBeLessThanOrEqual(100);
    expect(p.screen.to).toBeGreaterThanOrEqual(0);
  });
});

describe('site clock', () => {
  it('is day between sunrise 08:41 and sunset 16:29', () => {
    expect(isNight(new Date(2026, 11, 10, 14, 32).getTime())).toBe(false);
    expect(isNight(new Date(2026, 11, 10, 8, 30).getTime())).toBe(true);
    expect(isNight(new Date(2026, 11, 10, 16, 30).getTime())).toBe(true);
  });
});

describe('compartment scene geometry', () => {
  it('draws ten vent flaps, collapsed when closed', () => {
    const closed = ventBindings(0);
    expect(Object.keys(closed).filter((k) => k.endsWith('p'))).toHaveLength(10);
    expect(closed['vents.v00c']).toBe('0,0 0,0 0,0');
    expect(ventBindings(18)['vents.v00c']).not.toBe('0,0 0,0 0,0');
  });

  it('closes the energy screen from the gutter', () => {
    const open = screenBindings(0);
    expect(Number(screenBindings(35)['screenEdge.y1'])).toBeGreaterThan(Number(open['screenEdge.y1']));
  });
});
