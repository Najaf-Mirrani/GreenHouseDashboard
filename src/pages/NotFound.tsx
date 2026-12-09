import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/button-styles';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <>
      <PageHeader title="Page not found" description="The page you are looking for does not exist." />
      <div>
        <Link to="/" className={buttonClasses({ variant: 'primary' })}>
          Go to overview
        </Link>
      </div>
    </>
  );
}
