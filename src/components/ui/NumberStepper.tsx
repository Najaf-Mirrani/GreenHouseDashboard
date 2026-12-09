import type { InputHTMLAttributes } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/cn';

interface NumberStepperProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'size' | 'type'> {
  id: string;
  /** Text in the field. Kept as a string so the user can type freely ("2", "21.", …). */
  value: string;
  onValueChange: (text: string) => void;
  onDecrement: () => void;
  onIncrement: () => void;
  decrementLabel: string;
  incrementLabel: string;
  unit?: string;
  invalid?: boolean;
}

const stepButton =
  'flex w-12 flex-none cursor-pointer items-center justify-center border-0 bg-surface-2 text-text-2 hover:bg-surface-3 hover:text-text focus-ring-inset desktop:w-10 disabled:cursor-not-allowed disabled:opacity-45';

/** Number input with − / + buttons and a unit. 40 px desktop, 48 px touch. */
export function NumberStepper({
  id,
  value,
  onValueChange,
  onDecrement,
  onIncrement,
  decrementLabel,
  incrementLabel,
  unit,
  invalid,
  disabled,
  className,
  ...rest
}: NumberStepperProps) {
  return (
    <div
      className={cn(
        'flex h-12 items-stretch overflow-hidden rounded-md border bg-surface focus-within-field desktop:h-10',
        invalid ? 'border-alarm-solid' : 'border-border-strong',
        className,
      )}
    >
      <button type="button" className={stepButton} onClick={onDecrement} aria-label={decrementLabel} disabled={disabled}>
        <Minus size={16} aria-hidden="true" />
      </button>
      <div className="flex min-w-0 flex-1 items-center gap-1.5 border-x border-border px-2.5">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={value}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          onChange={(e) => onValueChange(e.target.value)}
          className="w-full min-w-0 border-0 bg-transparent text-right text-body-lg font-semibold text-text outline-none tabular"
          {...rest}
        />
        {unit && <span className="whitespace-nowrap text-meta text-text-3">{unit}</span>}
      </div>
      <button type="button" className={stepButton} onClick={onIncrement} aria-label={incrementLabel} disabled={disabled}>
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
