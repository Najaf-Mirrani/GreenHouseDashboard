import { PageHeader } from '@/components/dashboard/PageHeader';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function Alarms() {
  useDocumentTitle('Alarms');
  return <PageHeader title="Alarms" />;
}
