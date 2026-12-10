import { forwardRef } from 'react';
import { OctagonAlert, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { t as translate } from '@/i18n';
import { cropName } from '@/i18n/labels';
import { describeDiff, pendingLabel, type SetpointDiff } from '@/data/setpoints';
import { Count } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

interface PendingChangesProps {
  changes: SetpointDiff[];
  /** Number of fields with a validation error; applying is blocked while > 0. */
  errorCount: number;
  crop: string;
  onReview: () => void;
  onDiscard: () => void;
  className?: string;
}

function summaryLine(changes: SetpointDiff[]): string {
  if (changes.length === 0) return translate('climate:pending.emptySummary');
  return changes.map(describeDiff).join(' · ');
}

/** Desktop side card: list of changes, safety note, apply and discard. */
export const PendingChangesCard = forwardRef<HTMLButtonElement, PendingChangesProps>(function PendingChangesCard(
  { changes, errorCount, crop, onReview, onDiscard, className },
  reviewRef,
) {
  const { t } = useTranslation('climate');
  const blocked = errorCount > 0;
  return (
    <Card aria-labelledby="pending-title" className={className}>
      <CardHeader title={t('pending.title')} titleId="pending-title">
        <Count>{changes.length}</Count>
      </CardHeader>
      <div className="flex flex-col gap-4 px-5 pb-5 pt-4">
        {changes.length === 0 ? (
          <p className="text-text-3">{t('pending.empty')}</p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {changes.map((c) => (
              <li key={c.key} className="flex items-baseline justify-between gap-3">
                <span className="font-medium">{c.label}</span>
                <span className="whitespace-nowrap tabular">
                  <span className="text-text-3">{c.from}</span> → <strong>{c.to}</strong>
                </span>
              </li>
            ))}
          </ul>
        )}
        {blocked ? (
          <p className="m-0 flex items-start gap-2.5 rounded-md bg-alarm-bg p-3 text-meta text-alarm">
            <OctagonAlert size={16} aria-hidden="true" className="mt-px flex-none" />
            {pendingLabel(changes.length, errorCount)}.
          </p>
        ) : (
          <p className="m-0 flex items-start gap-2.5 rounded-md bg-ok-bg p-3 text-meta text-ok">
            <ShieldCheck size={16} aria-hidden="true" className="mt-px flex-none" />
            {t('pending.safe', { crop: cropName(crop).toLowerCase() })}
          </p>
        )}
        <div className="flex flex-col gap-2">
          <Button ref={reviewRef} variant="primary" block disabled={changes.length === 0 || blocked} onClick={onReview}>
            {t('pending.review')}
          </Button>
          <Button variant="secondary" block disabled={changes.length === 0 && !blocked} onClick={onDiscard}>
            {t('pending.discardChanges')}
          </Button>
        </div>
      </div>
    </Card>
  );
});

/** Tablet and phone: sticky bar at the bottom of the page (design: CompartmentTablet). */
export const PendingChangesBar = forwardRef<HTMLButtonElement, PendingChangesProps>(function PendingChangesBar(
  { changes, errorCount, onReview, onDiscard, className },
  reviewRef,
) {
  const { t } = useTranslation('climate');
  const blocked = errorCount > 0;
  return (
    <section
      aria-label={t('pending.title')}
      className={cn(
        'sticky bottom-[88px] z-[1] flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface px-5 py-4 shadow-md tablet:bottom-4',
        className,
      )}
    >
      <div className="min-w-0 flex-[1_1_300px]">
        <p className={cn('m-0 font-semibold', blocked && 'text-alarm')}>{pendingLabel(changes.length, errorCount)}</p>
        <p className="m-0 text-meta text-text-3">{summaryLine(changes)}</p>
      </div>
      <div className="flex flex-1 gap-3 sm:flex-none">
        <Button variant="secondary" size="lg" className="flex-1 sm:flex-none" disabled={changes.length === 0 && !blocked} onClick={onDiscard}>
          {t('pending.discard')}
        </Button>
        <Button ref={reviewRef} variant="primary" size="lg" className="flex-1 sm:flex-none" disabled={changes.length === 0 || blocked} onClick={onReview}>
          {t('pending.review')}
        </Button>
      </div>
    </section>
  );
});
