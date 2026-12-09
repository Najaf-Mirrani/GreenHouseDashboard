import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type CardProps = HTMLAttributes<HTMLElement> & {
  /** Render as `section` (default, for titled cards) or `div`. */
  as?: 'section' | 'div' | 'article';
};

export function Card({ as: Tag = 'section', className, ...rest }: CardProps) {
  return <Tag className={cn('rounded-lg border border-border bg-surface shadow-sm', className)} {...rest} />;
}

interface CardHeaderProps {
  title: ReactNode;
  /** Heading level for the title; cards sit under the page h1. */
  level?: 'h2' | 'h3';
  subtitle?: ReactNode;
  /** Content after the title (count, badge, link). */
  children?: ReactNode;
  className?: string;
  titleId?: string;
}

export function CardHeader({ title, level: H = 'h2', subtitle, children, className, titleId }: CardHeaderProps) {
  return (
    <div className={cn('flex min-h-[57px] flex-wrap items-center gap-3 border-b border-border px-5 py-4', className)}>
      <div className={cn('min-w-0', subtitle ? 'flex-[1_1_200px]' : undefined)}>
        <H id={titleId} className="text-h3">
          {title}
        </H>
        {subtitle && <p className="text-caption text-text-3">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
