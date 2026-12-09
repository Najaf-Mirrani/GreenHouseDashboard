import { CircleCheck, Info, OctagonAlert, TriangleAlert, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import { TONE_SOLID, TONE_TEXT, type Tone } from './tone';

/**
 * Status is never shown by colour alone: each tone has its own shape
 * (circle + check, triangle, octagon, circle + i).
 */
const ICONS: Record<Tone, LucideIcon> = {
  ok: CircleCheck,
  warning: TriangleAlert,
  alarm: OctagonAlert,
  info: Info,
};

interface StatusIconProps {
  tone: Tone;
  size?: number;
  /** `solid` for standalone icons, `text` when sitting next to same-tone text, `inherit` to use currentColor. */
  color?: 'solid' | 'text' | 'inherit';
  className?: string;
}

export function StatusIcon({ tone, size = 16, color = 'solid', className }: StatusIconProps) {
  const Icon = ICONS[tone];
  const colorClass = color === 'solid' ? TONE_SOLID[tone] : color === 'text' ? TONE_TEXT[tone] : undefined;
  return <Icon size={size} strokeWidth={2} aria-hidden="true" className={cn('flex-none', colorClass, className)} />;
}
