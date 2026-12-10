import { i18n } from '@/i18n';
import {
  crossFieldErrors,
  describeChange,
  diffSetpoints,
  getSetpointDefinition,
  parseSetpoint,
  snapSetpoint,
  validateSetpoint,
} from './setpoints';

const day = getSetpointDefinition('dayTemp');
const co2 = getSetpointDefinition('co2Target');

describe('parseSetpoint', () => {
  it('accepts values in range on the step grid, with a comma or a dot', () => {
    expect(parseSetpoint(day, '21.5')).toEqual({ ok: true, value: 21.5 });
    expect(parseSetpoint(day, '21,5')).toEqual({ ok: true, value: 21.5 });
  });

  it.each([
    ['', 'Enter a day temperature'],
    ['abc', 'Enter a number'],
    ['27', 'Max. day temperature is 26.0 °C'],
    ['15', 'Min. day temperature is 16.0 °C'],
    ['21.3', 'Use steps of 0.5 °C'],
  ])('rejects %j', (text, error) => {
    expect(parseSetpoint(day, text)).toEqual({ ok: false, error });
  });
});

describe('snapSetpoint', () => {
  it('clamps to the range and rounds to the step', () => {
    expect(snapSetpoint(day, 30)).toBe(26);
    expect(snapSetpoint(day, 21.3)).toBe(21.5);
    expect(snapSetpoint(co2, 820)).toBe(800);
  });
});

describe('crossFieldErrors', () => {
  it('flags a night temperature above the day temperature', () => {
    expect(crossFieldErrors({ dayTemp: 18, nightTemp: 19 }).nightTemp).toMatch(/can't be above day temperature/);
    expect(crossFieldErrors({ dayTemp: 21, nightTemp: 17.5 })).toEqual({});
  });
});

describe('diffSetpoints', () => {
  it('lists only changed setpoints, formatted', () => {
    const saved = { dayTemp: 21, nightTemp: 17.5, humidityLimit: 85, co2Target: 800 };
    expect(diffSetpoints(saved, { ...saved, humidityLimit: 83 })).toEqual([
      { key: 'humidityLimit', label: 'Humidity limit', from: '85 %', to: '83 %' },
    ]);
  });
});

describe('describeChange', () => {
  it('builds the history line from the stored values', () => {
    expect(describeChange({ key: 'nightTemp', from: 17, to: 17.5 })).toBe('Night temperature 17.0 °C → 17.5 °C');
  });
});

describe('in Dutch', () => {
  beforeEach(() => i18n.changeLanguage('nl'));
  afterEach(() => i18n.changeLanguage('en'));

  it('validates numbers and formats messages with a decimal comma', () => {
    expect(validateSetpoint(day, 21.5)).toBeNull();
    expect(validateSetpoint(day, 27)).toBe('Max. dagtemperatuur is 26,0 °C');
    expect(validateSetpoint(day, 21.3)).toBe('Gebruik stappen van 0,5 °C');
    expect(parseSetpoint(day, '21,5')).toEqual({ ok: true, value: 21.5 });
  });

  it('labels diffs and history in Dutch', () => {
    const saved = { dayTemp: 21, nightTemp: 17.5, humidityLimit: 85, co2Target: 800 };
    expect(diffSetpoints(saved, { ...saved, dayTemp: 21.5 })[0]).toMatchObject({ label: 'Dagtemperatuur', from: '21,0 °C' });
    expect(describeChange({ key: 'co2Target', from: 900, to: 800 })).toBe('CO₂-doel 900 ppm → 800 ppm');
  });
});
