import { forwardRef, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  wrapperClassName?: string;
}

/** Native select styled like the design (keeps native keyboard and mobile pickers). */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { wrapperClassName, className, children, ...rest },
  ref,
) {
  return (
    <div className={cn('relative inline-flex flex-none', wrapperClassName)}>
      <select
        ref={ref}
        className={cn(
          'h-11 w-full cursor-pointer appearance-none rounded-md border border-border-strong bg-surface pl-3 pr-9 text-body text-text desktop:h-10',
          'focus-visible:border-focus focus-visible:shadow-[0_0_0_3px_var(--focus-weak)] focus-visible:outline-none',
          className,
        )}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-3"
      />
    </div>
  );
});
