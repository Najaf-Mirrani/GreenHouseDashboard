import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { StatusIcon } from './StatusIcon';
import type { Tone } from './tone';

export type BadgeTone = Tone | 'neutral' | 'brand' | 'active' | 'solid-alarm';

const tones: Record<BadgeTone, string> = {
  ok: 'bg-ok-bg text-ok border-ok-border',
  warning: 'bg-warn-bg text-warn border-warn-border',
  alarm: 'bg-alarm-bg text-alarm border-alarm-border',
  info: 'bg-info-bg text-info border-info-border',
  neutral: 'bg-surface-2 text-text-2 border-border',
  brand: 'bg-brand-weak text-brand-text border-transparent',
  active: 'bg-surface text-text border-text-3',
  'solid-alarm': 'bg-alarm-solid text-alarm-on border-transparent',
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  /** Leading icon. Status tones get their shape icon automatically unless `icon={null}`. */
  icon?: ReactNode;
}

/** Small label: status, alarm state, counts and neutral metadata. */
export function Badge({ tone = 'neutral', icon, className, children, ...rest }: BadgeProps) {
  const isStatus = tone === 'ok' || tone === 'warning' || tone === 'alarm' || tone === 'info';
  const leading = icon !== undefined ? icon : isStatus ? <StatusIcon tone={tone} size={14} color="inherit" /> : null;
  return (
    <span
      className={cn(
        'inline-flex h-6 flex-none items-center gap-1 whitespace-nowrap rounded-sm border px-2 text-caption font-semibold',
        tones[tone],
        className,
      )}
      {...rest}
    >
      {leading}
      {children}
    </span>
  );
}

/** Round count pill (design: `.count`). */
export function Count({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-surface-3 px-1.5 text-caption font-bold text-text-2 tabular',
        className,
      )}
    >
      {children}
    </span>
  );
}
