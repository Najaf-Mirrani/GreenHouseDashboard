import { useTranslation } from 'react-i18next';
import { Construction } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/button-styles';
import { PageHeader } from '@/components/dashboard/PageHeader';
import type { NavId } from '@/components/dashboard/navigation';
import { SITE } from '@/data/site';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

interface PlaceholderProps {
  /** Navigation id of the page; its title is the translated nav label. */
  page: NavId;
}

/** Irrigation, Reports and Settings are in the navigation but not part of this prototype. */
export function Placeholder({ page }: PlaceholderProps) {
  const { t } = useTranslation('shell');
  const title = t(`nav.${page}`);
  useDocumentTitle(title);
  return (
    <>
      <PageHeader eyebrow={t('placeholder.eyebrow', { location: SITE.location })} title={title} />
      <section className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface px-6 py-16 text-center shadow-sm">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-info-bg text-info">
          <Construction size={28} aria-hidden="true" />
        </span>
        <h2 className="text-h3">{t('placeholder.title', { title })}</h2>
        <p className="max-w-[440px] text-text-3">{t('placeholder.body')}</p>
        <Link to="/" className={buttonClasses({ variant: 'secondary' })}>
          {t('placeholder.back')}
        </Link>
      </section>
    </>
  );
}
