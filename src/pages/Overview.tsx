import { PageHeader } from '@/components/dashboard/PageHeader';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function Overview() {
  useDocumentTitle('Overview');
  return <PageHeader title="Overview" />;
}
