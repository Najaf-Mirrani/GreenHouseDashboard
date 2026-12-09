import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { segItem, segSizes, segTrack, type SegSize } from './segmented-styles';

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  /** Full accessible name when the visible label is abbreviated. */
  ariaLabel?: string;
}

interface SegmentedControlProps<T extends string> {
  /** Accessible name of the group. */
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: SegSize;
  className?: string;
}

/**
 * A group of toggle buttons where exactly one is pressed (`aria-pressed`).
 * Use `Tabs variant="segmented"` instead when it switches a panel of content.
 */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  size = 'adaptive',
  className,
}: SegmentedControlProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn(segTrack, className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          aria-label={o.ariaLabel}
          onClick={() => onChange(o.value)}
          className={cn(segItem, segSizes[size])}
        >
          {o.icon}
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}
