import { PageHeader } from '@/components/dashboard/PageHeader';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function ClimateControl() {
  useDocumentTitle('Climate control');
  return <PageHeader title="Climate control" />;
}
