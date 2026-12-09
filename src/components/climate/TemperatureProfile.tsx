import type { Setpoints } from '@/types';
import { Card, CardHeader } from '@/components/ui/Card';
import { formatNumber } from '@/lib/format';

type Temps = Pick<Setpoints, 'dayTemp' | 'nightTemp'>;

/* Geometry from the design: a 320 × 150 viewBox with the plot between x 28–312 and y 8–122. */
const W = 320;
const LEFT = 28;
const RIGHT = 312;
const TOP = 8;
const BOTTOM = 122;
const HOURS = [0, 6, 12, 18, 24];

/** Night until 06:00, ramp to day by 07:00, day until 17:00, ramp to night by 18:00. */
const PROFILE: Array<[hour: number, period: 'day' | 'night']> = [
  [0, 'night'],
  [6, 'night'],
  [7, 'day'],
  [17, 'day'],
  [18, 'night'],
  [24, 'night'],
];

function scaleFor(values: number[]) {
  // 14–24 °C as designed, widened in 2 °C steps when a value falls outside.
  const lo = Math.min(14, Math.floor(Math.min(...values) / 2) * 2);
  const hi = Math.max(24, Math.ceil(Math.max(...values) / 2) * 2);
  const ticks: number[] = [];
  for (let t = Math.ceil((lo + 1) / 4) * 4; t <= hi; t += 4) ticks.push(t);
  return { lo, hi, ticks };
}

const x = (h: number) => LEFT + (h / 24) * (RIGHT - LEFT);

function path(t: Temps, y: (v: number) => number): string {
  return PROFILE.map(([h, period], i) => `${i ? 'L' : 'M'}${x(h).toFixed(1)} ${y(period === 'day' ? t.dayTemp : t.nightTemp).toFixed(1)}`).join(' ');
}

const describe = (t: Temps) => `day ${formatNumber(t.dayTemp, 1)} °C, night ${formatNumber(t.nightTemp, 1)} °C`;

interface TemperatureProfileProps {
  saved: Temps;
  pending: Temps;
  className?: string;
}

/** Saved (solid) and pending (dashed) 24-hour temperature targets. */
export function TemperatureProfile({ saved, pending, className }: TemperatureProfileProps) {
  const hasPending = saved.dayTemp !== pending.dayTemp || saved.nightTemp !== pending.nightTemp;
  const { lo, hi, ticks } = scaleFor([saved.dayTemp, saved.nightTemp, pending.dayTemp, pending.nightTemp]);
  const y = (v: number) => TOP + ((hi - v) / (hi - lo)) * (BOTTOM - TOP);
  const label = `Temperature profile: ${describe(saved)}${hasPending ? `; pending ${describe(pending)}` : ''}`;

  return (
    <Card aria-labelledby="profile-title" className={className}>
      <CardHeader title="Day / night temperature profile" titleId="profile-title" />
      <div className="flex flex-col gap-3 px-5 pb-5 pt-4">
        <svg viewBox={`0 0 ${W} 150`} role="img" aria-label={label} className="block h-auto w-full">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={LEFT} x2={RIGHT} y1={y(t)} y2={y(t)} stroke="var(--border)" />
              <text x={LEFT - 6} y={y(t) + 4} textAnchor="end" className="fill-text-3 text-tick">
                {t}°
              </text>
            </g>
          ))}
          {HOURS.map((h) => (
            <text key={h} x={x(h)} y={142} textAnchor={h === 0 ? 'start' : h === 24 ? 'end' : 'middle'} className="fill-text-3 text-tick">
              {String(h).padStart(2, '0')}:00
            </text>
          ))}
          <path d={path(saved, y)} fill="none" stroke="var(--text-2)" strokeWidth={2} strokeLinejoin="round" />
          {hasPending && (
            <path d={path(pending, y)} fill="none" stroke="var(--brand-text)" strokeWidth={2} strokeDasharray="5 3" strokeLinejoin="round" />
          )}
        </svg>
        <div className="flex gap-5 text-caption text-text-2" aria-hidden="true">
          <span className="inline-flex items-center gap-2">
            <svg width="20" height="8">
              <line x1="0" y1="4" x2="20" y2="4" stroke="var(--text-2)" strokeWidth={2} />
            </svg>
            Saved
          </span>
          <span className="inline-flex items-center gap-2">
            <svg width="20" height="8">
              <line x1="0" y1="4" x2="20" y2="4" stroke="var(--brand-text)" strokeWidth={2} strokeDasharray="5 3" />
            </svg>
            Pending
          </span>
        </div>
      </div>
    </Card>
  );
}
