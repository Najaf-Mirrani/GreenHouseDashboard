import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: ReactNode;
  /** Overline above the title (design: `.eyebrow`). */
  eyebrow?: ReactNode;
  /** Replaces the eyebrow, e.g. a breadcrumb. */
  above?: ReactNode;
  description?: ReactNode;
  /** Right-aligned status and actions. */
  actions?: ReactNode;
}

export function PageHeader({ title, eyebrow, above, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="min-w-0 flex-[1_1_300px]">
        {above}
        {eyebrow && <div className="text-caption font-semibold uppercase tracking-[0.05em] text-text-3">{eyebrow}</div>}
        <h1 className="mt-1 text-h1">{title}</h1>
        {description && <p className="mt-1 text-text-3">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}
