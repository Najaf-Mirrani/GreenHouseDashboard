import { Leaf } from 'lucide-react';
import { cn } from '@/lib/cn';

interface LogoProps {
  /** Show the "GreenHouse" word mark next to the tile. */
  withWordmark?: boolean;
  className?: string;
}

export function Logo({ withWordmark = true, className }: LogoProps) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <span
        className="flex h-8 w-8 flex-none items-center justify-center rounded-md bg-brand-logo text-white"
        {...(withWordmark ? { 'aria-hidden': true } : { role: 'img', 'aria-label': 'GreenHouse' })}
      >
        <Leaf size={18} strokeWidth={2} aria-hidden="true" />
      </span>
      {withWordmark && <span className="text-lead font-bold tracking-[-0.01em] text-side-strong">GreenHouse</span>}
    </span>
  );
}
