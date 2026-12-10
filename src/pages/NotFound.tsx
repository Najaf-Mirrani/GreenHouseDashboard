import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/button-styles';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function NotFound() {
  const { t } = useTranslation('shell');
  useDocumentTitle(t('notFound.title'));
  return (
    <>
      <PageHeader title={t('notFound.title')} description={t('notFound.description')} />
      <div>
        <Link to="/" className={buttonClasses({ variant: 'primary' })}>
          {t('notFound.back')}
        </Link>
      </div>
    </>
  );
}
