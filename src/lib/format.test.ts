import { afterEach, describe, expect, it } from 'vitest';
import { i18n } from '@/i18n';
import { formatDayTime, formatDelta, formatDuration, formatMonthDay, formatNumber } from './format';

const at = (h: number, m: number, daysAgo = 0) => new Date(2026, 11, 10 - daysAgo, h, m).getTime();
const now = at(14, 32);

describe('format follows the language', () => {
  afterEach(() => i18n.changeLanguage('en'));

  it('uses English by default', () => {
    expect(formatNumber(21.5, 1)).toBe('21.5');
    expect(formatDelta(-0.2, 1)).toBe('−0.2');
    expect(formatDuration(65 * 60_000)).toBe('1 h 05 min');
    expect(formatDayTime(at(14, 20), now)).toBe('Today 14:20');
    expect(formatMonthDay(8, 14)).toBe('14 Aug');
  });

  it('uses a decimal comma and Dutch words in Dutch', async () => {
    await i18n.changeLanguage('nl');
    expect(formatNumber(21.5, 1)).toBe('21,5');
    expect(formatDelta(0.2, 1)).toBe('+0,2');
    expect(formatDuration(65 * 60_000)).toBe('1 u 05 min');
    expect(formatDayTime(at(14, 20), now)).toBe('Vandaag 14:20');
    expect(formatDayTime(at(22, 10, 1), now)).toBe('Gisteren 22:10');
    expect(formatMonthDay(8, 14)).toBe('14 aug');
  });
});
