import { cn } from '@/lib/cn';

interface ProgressBarProps {
  /** 0–100. */
  value: number;
  label: string;
  className?: string;
}

/** Thin read-only bar (screens & vents). Exposed as a meter for screen readers. */
export function ProgressBar({ value, label, className }: ProgressBarProps) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v)}
      aria-valuetext={`${Math.round(v)} percent`}
      className={cn('h-1.5 overflow-hidden rounded-[3px] bg-surface-3', className)}
    >
      <span className="block h-full rounded-[3px] bg-brand-text transition-[width] duration-500" style={{ width: `${v}%` }} />
    </div>
  );
}
