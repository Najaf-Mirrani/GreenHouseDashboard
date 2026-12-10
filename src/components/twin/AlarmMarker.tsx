import { Check, OctagonAlert, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { MarkerKind } from './marker-kind';

const KIND_CLASS: Record<MarkerKind, string> = { alarm: 'twin-mk-alarm', warning: 'twin-mk-warn', ack: 'twin-mk-ack' };

/** The round marker itself: pulsing for active alarms, a static ring with reduced motion. */
export function MarkerDot({ kind, small, className }: { kind: MarkerKind; small?: boolean; className?: string }) {
  const size = small ? 14 : 18;
  return (
    <span className={cn('twin-mk', KIND_CLASS[kind], small && 'twin-mk-sm', className)} aria-hidden="true">
      {kind === 'alarm' && <OctagonAlert size={size} strokeWidth={2} />}
      {kind === 'warning' && <TriangleAlert size={size} strokeWidth={2} />}
      {kind === 'ack' && <Check size={size} strokeWidth={2} />}
    </span>
  );
}

interface AlarmMarkerProps {
  kind: MarkerKind;
  title: string;
  detail: string;
  /** Position in % of the scene box. The marker's centre sits 18 px right of `x`. */
  x: number;
  y: number;
  label: string;
  onClick: () => void;
}

/** Alarm marker pinned above the exact sensor, valve or vent. It is a button: it selects the compartment. */
export function AlarmMarker({ kind, title, detail, x, y, label, onClick }: AlarmMarkerProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="twin-mk-wrap absolute z-[2] inline-flex -translate-x-[18px] -translate-y-1/2 cursor-pointer items-center gap-2 rounded-[20px] border-0 bg-transparent p-0 focus-ring-tight"
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      <MarkerDot kind={kind} />
      <span className="inline-flex flex-col items-start whitespace-nowrap rounded-md border border-border bg-surface px-2.5 py-1 text-left shadow-md">
        <b className="text-caption text-text">{title}</b>
        <span className="text-tick text-text-3">{detail}</span>
      </span>
    </button>
  );
}
