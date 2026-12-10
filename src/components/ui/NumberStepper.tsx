import type { ChangeEvent, InputHTMLAttributes, KeyboardEvent } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/cn';
import { decimalSeparator, formatNumber } from '@/lib/format';

interface NumberStepperProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'size' | 'type'> {
  id: string;
  /**
   * Text in the field. Kept as a string so the user can type freely ("2", "21.", …).
   * `onValueChange` always reports a "." decimal point, also when a Dutch user types "21,5".
   */
  value: string;
  onValueChange: (text: string) => void;
  onDecrement: () => void;
  onIncrement: () => void;
  decrementLabel: string;
  incrementLabel: string;
  unit?: string;
  invalid?: boolean;
}

/** "21.5" with the decimal places it was typed with, e.g. "21.50" → 2. */
const COMPLETE_NUMBER = /^\d+(?:\.(\d+))?$/;

/** Text shown in a decimal-comma field: complete numbers via formatNumber, partial input as typed. */
function toDisplay(text: string): string {
  const canonical = text.replace(',', '.');
  const match = COMPLETE_NUMBER.exec(canonical);
  if (match) return formatNumber(Number(canonical), match[1]?.length ?? 0);
  return canonical.replace('.', decimalSeparator());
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
  min,
  max,
  ...rest
}: NumberStepperProps) {
  // English keeps the native number input. With a decimal comma a number input would reject
  // "21,5", so the field becomes a text spinbutton that accepts both "," and ".".
  const comma = decimalSeparator() === ',';
  const numeric = Number(value.replace(',', '.'));
  const fieldProps = comma
    ? {
        type: 'text',
        role: 'spinbutton',
        value: toDisplay(value),
        'aria-valuenow': value.trim() !== '' && Number.isFinite(numeric) ? numeric : undefined,
        'aria-valuemin': min === undefined ? undefined : Number(min),
        'aria-valuemax': max === undefined ? undefined : Number(max),
        onChange: (e: ChangeEvent<HTMLInputElement>) => onValueChange(e.target.value.replace(',', '.')),
        onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
          e.preventDefault();
          if (e.key === 'ArrowUp') onIncrement();
          else onDecrement();
        },
      }
    : {
        type: 'number',
        value,
        min,
        max,
        onChange: (e: ChangeEvent<HTMLInputElement>) => onValueChange(e.target.value),
      };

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
          inputMode="decimal"
          disabled={disabled}
          aria-invalid={invalid || undefined}
          {...fieldProps}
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
