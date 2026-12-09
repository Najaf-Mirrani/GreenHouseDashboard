import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-pressed'> {
  pressed: boolean;
}

/** Toggleable filter chip (36 px desktop, 44 px touch). */
export function Chip({ pressed, className, type = 'button', ...rest }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      className={cn(
        'inline-flex h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border px-3.5 text-meta font-medium transition-colors focus-ring desktop:h-9 desktop:px-3',
        pressed
          ? 'border-brand-text bg-brand-weak font-semibold text-brand-text'
          : 'border-border-strong bg-surface text-text-2 hover:bg-surface-2',
        className,
      )}
      {...rest}
    />
  );
}
