import { memo, useMemo } from 'react';

interface SparklineProps {
  values: number[];
  /** Dashed reference line (target or limit). */
  reference?: number | null;
  /** Stroke/fill colour; a CSS colour or `var(--token)`. */
  color: string;
  className?: string;
}

const W = 180;
const H = 36;
const PAD = 2;

/**
 * 24 h trend for a KPI card. Hand-drawn SVG instead of Recharts on purpose: it has no axes or
 * interaction, re-renders on every live tick in five cards, and stretches to the card width
 * exactly like the design (`preserveAspectRatio="none"` with non-scaling strokes).
 */
export const Sparkline = memo(function Sparkline({ values, reference, color, className }: SparklineProps) {
  const { line, area, refY } = useMemo(() => {
    const all = reference == null ? values : [...values, reference];
    const min = Math.min(...all);
    const max = Math.max(...all);
    const span = max - min || 1;
    const y = (v: number) => PAD + (1 - (v - min) / span) * (H - PAD * 2);
    const x = (i: number) => (values.length > 1 ? (i / (values.length - 1)) * W : 0);
    const pts = values.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`);
    const line = `M${pts.join(' L')}`;
    return { line, area: `${line} L${W} ${H} L0 ${H} Z`, refY: reference == null ? null : y(reference) };
  }, [values, reference]);

  if (values.length < 2) return null;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" className={className} style={{ color }}>
      <path d={area} fill="currentColor" opacity={0.12} />
      {refY !== null && (
        <line
          x1={0}
          x2={W}
          y1={refY}
          y2={refY}
          stroke="var(--text-3)"
          strokeWidth={1}
          strokeDasharray="3 3"
          vectorEffect="non-scaling-stroke"
        />
      )}
      <path d={line} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
});
