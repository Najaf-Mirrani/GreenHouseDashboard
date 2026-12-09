import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';

interface SkeletonProps {
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  className?: string;
}

/** Shimmer placeholder. Hidden from assistive tech; the container should carry `aria-busy`. */
export function Skeleton({ width = '100%', height = 14, className }: SkeletonProps) {
  return <span aria-hidden="true" className={cn('skeleton', className)} style={{ width, height }} />;
}
