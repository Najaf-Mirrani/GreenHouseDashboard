import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Icon before the text. */
  leading?: ReactNode;
  /** Unit after the text, e.g. "°C". */
  unit?: ReactNode;
  invalid?: boolean;
  wrapperClassName?: string;
}

/** Text input · default | focus | error | disabled. 40 px desktop, 44 px touch. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { leading, unit, invalid, disabled, wrapperClassName, className, ...rest },
  ref,
) {
  return (
    <div
      className={cn(
        'flex h-11 items-center gap-2 rounded-md border bg-surface px-3 text-text focus-within-field desktop:h-10',
        invalid ? 'border-alarm-solid' : 'border-border-strong',
        disabled && 'border-border bg-disabled-bg text-disabled-text',
        wrapperClassName,
      )}
    >
      {leading && <span className="flex flex-none text-text-3">{leading}</span>}
      <input
        ref={ref}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className={cn(
          'w-full min-w-0 flex-1 border-0 bg-transparent text-body text-text outline-none placeholder:text-text-3 disabled:text-disabled-text',
          className,
        )}
        {...rest}
      />
      {unit && <span className="whitespace-nowrap text-meta text-text-3">{unit}</span>}
    </div>
  );
});
