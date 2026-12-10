import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  /** Visible "On"/"Off" state text next to the switch. */
  showState?: boolean;
  disabled?: boolean;
  className?: string;
}

/** Switch for non-critical settings that apply instantly (role="switch"). */
export function Toggle({ checked, onChange, label, showState = true, disabled, className }: ToggleProps) {
  const { t } = useTranslation('shell');
  const id = useId();
  return (
    <div className={cn('flex min-h-11 items-center gap-3', className)}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 flex-none cursor-pointer rounded-full border-0 p-0 transition-colors focus-ring',
          'disabled:cursor-not-allowed disabled:opacity-45',
          checked ? 'bg-brand' : 'bg-border-strong',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,.25)] transition-[left] duration-150',
            checked ? 'left-[22px]' : 'left-0.5',
          )}
        />
      </button>
      <label htmlFor={id} className={cn('font-medium', disabled && 'text-disabled-text')}>
        {label}
      </label>
      {showState && (
        <span aria-hidden="true" className="ml-auto text-meta text-text-3">
          {checked ? t('ui.on') : t('ui.off')}
        </span>
      )}
    </div>
  );
}
