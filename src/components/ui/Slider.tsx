import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';

interface SliderProps {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  /** Accessible name; the design always pairs the slider with a labelled number input. */
  label: string;
  /** Spoken value, e.g. "21.0 °C". */
  valueText: string;
  minLabel?: string;
  maxLabel?: string;
  disabled?: boolean;
  className?: string;
}

/** Range slider with a filled track. 22 px thumb on desktop, 28 px on touch. */
export function Slider({ value, min, max, step, onChange, label, valueText, minLabel, maxLabel, disabled, className }: SliderProps) {
  const fill = `${(((Math.min(max, Math.max(min, value)) - min) / (max - min)) * 100).toFixed(1)}%`;
  return (
    <div className={className}>
      <div className="flex h-11 items-center">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-label={label}
          aria-valuetext={valueText}
          onChange={(e) => onChange(Number(e.target.value))}
          className={cn('gs-range [--thumb:28px] desktop:[--thumb:22px]')}
          style={{ '--fill': fill } as CSSProperties}
        />
      </div>
      {(minLabel || maxLabel) && (
        <div aria-hidden="true" className="flex justify-between text-caption text-text-3 tabular">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      )}
    </div>
  );
}
