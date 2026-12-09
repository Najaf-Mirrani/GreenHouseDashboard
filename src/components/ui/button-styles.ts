import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
/**
 * `sm` and `md` are the desktop sizes from the design (32 / 40 px). Below the desktop breakpoint
 * they grow to the tablet sizes (44 / 48 px) so touch targets stay ≥ 44 px.
 * `touch` (44) and `lg` (48) are fixed.
 */
export type ButtonSize = 'sm' | 'md' | 'touch' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-md border font-semibold whitespace-nowrap no-underline ' +
  'transition-colors duration-100 cursor-pointer select-none focus-ring ' +
  'disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-text disabled:border-transparent';

const variants: Record<ButtonVariant, string> = {
  primary: 'border-transparent bg-brand text-brand-on hover:bg-brand-hover active:bg-brand-press',
  secondary: 'bg-surface text-text border-border-strong hover:bg-surface-2 hover:border-text-3 active:bg-surface-3',
  ghost: 'border-transparent bg-transparent text-brand-text hover:bg-brand-weak active:bg-surface-3',
  danger: 'border-transparent bg-danger text-white hover:bg-danger-hover active:bg-danger-press',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-11 px-4 text-body desktop:h-8 desktop:px-3 desktop:text-meta',
  md: 'h-12 px-5 text-body-lg desktop:h-10 desktop:px-4 desktop:text-body',
  touch: 'h-11 px-4 text-body',
  lg: 'h-12 px-5 text-body-lg',
};

const iconOnlySizes: Record<ButtonSize, string> = {
  sm: 'h-11 w-11 desktop:h-8 desktop:w-8',
  md: 'h-11 w-11 desktop:h-10 desktop:w-10',
  touch: 'h-11 w-11',
  lg: 'h-12 w-12',
};

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
  block?: boolean;
  className?: string;
}

/** Class list for a button. Also used to style router links as buttons. */
export function buttonClasses({ variant = 'secondary', size = 'md', iconOnly, block, className }: ButtonStyleOptions = {}) {
  return cn(base, variants[variant], iconOnly ? cn(iconOnlySizes[size], 'p-0') : sizes[size], block && 'w-full', className);
}
