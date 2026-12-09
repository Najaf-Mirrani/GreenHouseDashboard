import { Construction } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/button-styles';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SITE } from '@/data/site';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

interface PlaceholderProps {
  title: string;
}

/** Irrigation, Reports and Settings are in the navigation but not part of this prototype. */
export function Placeholder({ title }: PlaceholderProps) {
  useDocumentTitle(title);
  return (
    <>
      <PageHeader eyebrow={`All compartments · ${SITE.location}`} title={title} />
      <section className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface px-6 py-16 text-center shadow-sm">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-info-bg text-info">
          <Construction size={28} aria-hidden="true" />
        </span>
        <h2 className="text-h3">{title} isn’t part of this prototype</h2>
        <p className="max-w-[440px] text-text-3">
          This concept focuses on climate monitoring and control. Overview, Climate and Alarms are fully designed and
          working.
        </p>
        <Link to="/" className={buttonClasses({ variant: 'secondary' })}>
          Back to overview
        </Link>
      </section>
    </>
  );
}
