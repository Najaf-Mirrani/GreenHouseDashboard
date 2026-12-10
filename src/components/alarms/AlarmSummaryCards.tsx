import { useTranslation } from 'react-i18next';
import { CircleCheck, Clock, Eye, OctagonAlert, type LucideIcon } from 'lucide-react';
import type { AlarmSummary } from '@/data/alarmFilters';
import { Card } from '@/components/ui/Card';
import { TONE_SOFT, type Tone } from '@/components/ui/tone';
import { cn } from '@/lib/cn';

function SummaryCard({ label, value, icon: Icon, tone }: { label: string; value: string | number; icon: LucideIcon; tone: Tone }) {
  return (
    <Card as="div" className="flex min-w-0 items-center gap-3 p-4">
      <span className={cn('flex h-10 w-10 flex-none items-center justify-center rounded-toast', TONE_SOFT[tone])}>
        <Icon size={20} aria-hidden="true" />
      </span>
      <dl className="m-0 flex min-w-0 flex-col-reverse">
        <dd className="m-0 text-metric font-bold tabular">{value}</dd>
        <dt className="text-meta text-text-3">{label}</dt>
      </dl>
    </Card>
  );
}

/** Four headline numbers above the alarm table. */
export function AlarmSummaryCards({ summary }: { summary: AlarmSummary }) {
  const { t } = useTranslation('alarms');
  return (
    <div className="grid grid-cols-2 gap-3 tablet:grid-cols-4 tablet:gap-4">
      <SummaryCard label={t('summary.active')} value={summary.active} icon={OctagonAlert} tone="alarm" />
      <SummaryCard label={t('summary.acknowledged')} value={summary.acknowledged} icon={Eye} tone="warning" />
      <SummaryCard label={t('summary.resolved')} value={summary.resolved} icon={CircleCheck} tone="ok" />
      <SummaryCard label={t('summary.medianAck')} value={summary.medianAck} icon={Clock} tone="info" />
    </div>
  );
}
