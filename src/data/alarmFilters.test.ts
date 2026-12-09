import type { Alarm } from '@/types';
import { HOUR } from '@/lib/clock';
import { DEFAULT_FILTERS, filterAlarms, filtersFromParams, filtersToParams, inRange, median, summarise, toCsv } from './alarmFilters';

const now = Date.UTC(2026, 11, 9, 14, 32);
const alarm = (over: Partial<Alarm>): Alarm => ({
  id: 'A-1',
  severity: 'alarm',
  title: 'Humidity above 85 %',
  reading: '87 % RH',
  reference: 'limit 85 %',
  compartmentId: 'c2',
  status: 'active',
  startedAt: now - HOUR,
  ...over,
});

const alarms = [
  alarm({ id: 'A-1' }),
  alarm({ id: 'A-2', severity: 'warning', title: 'CO₂ below target', compartmentId: 'c3', status: 'acknowledged', startedAt: now - 2 * HOUR, acknowledgedAt: now - 2 * HOUR + 4 * 60_000 }),
  alarm({ id: 'A-3', severity: 'info', title: 'Screen gap opened', status: 'resolved', startedAt: now - 3 * 24 * HOUR, acknowledgedAt: now - 3 * 24 * HOUR + 8 * 60_000 }),
];

describe('filterAlarms', () => {
  it('combines severity, compartment, status and search', () => {
    expect(filterAlarms(alarms, DEFAULT_FILTERS)).toHaveLength(3);
    expect(filterAlarms(alarms, { ...DEFAULT_FILTERS, severities: ['warning', 'info'] }).map((a) => a.id)).toEqual(['A-2', 'A-3']);
    expect(filterAlarms(alarms, { ...DEFAULT_FILTERS, compartment: 'c3' }).map((a) => a.id)).toEqual(['A-2']);
    expect(filterAlarms(alarms, { ...DEFAULT_FILTERS, status: 'resolved' }).map((a) => a.id)).toEqual(['A-3']);
    expect(filterAlarms(alarms, { ...DEFAULT_FILTERS, query: 'co₂' }).map((a) => a.id)).toEqual(['A-2']);
    expect(filterAlarms(alarms, { ...DEFAULT_FILTERS, query: 'a-3' }).map((a) => a.id)).toEqual(['A-3']);
  });

  it('limits by time range, newest first', () => {
    expect(inRange(alarms, '24h', now).map((a) => a.id)).toEqual(['A-1', 'A-2']);
    expect(inRange(alarms, '7d', now)).toHaveLength(3);
  });
});

describe('summarise', () => {
  it('counts statuses and takes the median time to acknowledge', () => {
    expect(summarise(alarms)).toEqual({ active: 1, acknowledged: 1, resolved: 1, medianAck: '6 min' });
    expect(median([])).toBeNull();
    expect(median([3, 9, 6])).toBe(6);
  });
});

describe('URL params', () => {
  it('round-trips filters and leaves defaults out of the URL', () => {
    const filters = { ...DEFAULT_FILTERS, query: 'vent', severities: ['alarm'] as const, compartment: 'c1' as const, range: '30d' as const };
    const params = filtersToParams(filters);
    expect(params.toString()).toBe('q=vent&severity=alarm&compartment=c1&range=30d');
    expect(filtersFromParams(params)).toEqual(filters);
    expect(filtersToParams(DEFAULT_FILTERS).toString()).toBe('');
  });

  it('ignores unknown values', () => {
    expect(filtersFromParams(new URLSearchParams('status=bogus&compartment=c9&range=1y'))).toEqual(DEFAULT_FILTERS);
  });
});

describe('toCsv', () => {
  it('quotes cells that need it', () => {
    const csv = toCsv([alarm({ title: 'Vent "3B", stuck' })], () => 2, now);
    expect(csv.split('\r\n')[1]).toContain('"Vent ""3B"", stuck"');
  });
});
