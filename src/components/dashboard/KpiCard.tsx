import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Status } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { statusTone } from '@/components/ui/tone';
import { statusShortWord, statusWord } from '@/i18n/labels';
import { cn } from '@/lib/cn';
import { Sparkline } from './Sparkline';

export type KpiStatus = Status | 'loading';

export interface KpiCardProps {
  label: string;
  icon: ReactNode;
  /** `normal` | `warning` | `alarm` | `loading` */
  status: KpiStatus;
  /** Formatted value, e.g. "20.8". Not needed while loading. */
  value?: string;
  unit?: string;
  /** Formatted change, e.g. "−0.2". */
  delta?: string;
  /** Spoken explanation of the delta. Defaults to "change in the last hour". */
  deltaLabel?: string;
  /** Footer text, e.g. "Target 21.0 °C". */
  reference?: string;
  /** 24 h values for the sparkline. */
  trend?: number[];
  /** Reference value drawn as a dashed line on the sparkline when the status is not normal. */
  trendReference?: number | null;
  /** v2 Overview: larger value (38 px). */
  size?: "md" | "lg";
  /** Heading level for the label; h3 when the cards sit under a section heading. */
  headingLevel?: "h2" | "h3";
  /** Changing this replays the value entrance (used when another compartment is selected). */
  animateKey?: string;
  className?: string;
}

const SPARK_COLOR: Record<Status, string> = {
  normal: 'var(--series-1)',
  warning: 'var(--warn-solid)',
  alarm: 'var(--alarm-solid)',
};

const CARD_STATUS: Record<KpiStatus, string> = {
  normal: '',
  loading: '',
  warning: 'border-warn-border',
  alarm: 'border-alarm-border shadow-[0_0_0_1px_var(--alarm-border),var(--shadow-sm)]',
};

const cardBase = 'flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-sm';

/** Live measurement with target, 24 h sparkline and status (icon + word, never colour alone). */
export function KpiCard({
  label,
  icon,
  status,
  value,
  unit,
  delta,
  deltaLabel,
  reference,
  trend,
  trendReference,
  size = "md",
  headingLevel: Heading = "h2",
  animateKey,
  className,
}: KpiCardProps) {
  const { t } = useTranslation('overview');
  const titleId = useId();
  if (status === 'loading') {
    return (
      <section aria-busy="true" aria-label={t('kpi.loadingAria', { label })} className={cn(cardBase, className)}>
        <span className="sr-only">{t('kpi.loadingSr', { label: label.toLowerCase() })}</span>
        <Skeleton width="55%" height={20} />
        <Skeleton width="70%" height={40} />
        <Skeleton height={36} />
        <div className="flex justify-between">
          <Skeleton width="40%" height={24} />
          <Skeleton width="28%" height={24} />
        </div>
      </section>
    );
  }

  const tone = statusTone(status);
  return (
    <section aria-labelledby={titleId} className={cn(cardBase, CARD_STATUS[status], className)} data-status={status}>
      <Heading id={titleId} className="flex items-center gap-2 text-body font-semibold text-text-2">
        <span className="flex text-text-3">{icon}</span>
        {label}
      </Heading>
      <div key={animateKey} className={cn("flex min-w-0 items-baseline gap-1.5", animateKey !== undefined && "twin-value-in")}>
        <span className={cn("font-semibold tabular", size === "lg" ? "text-[38px] leading-[44px] tracking-[-0.02em]" : "text-kpi")}>{value}</span>
        {unit && <span className="truncate text-body font-medium text-text-3">{unit}</span>}
        {delta && (
          <span className="ml-auto whitespace-nowrap text-caption font-semibold text-text-3 tabular">
            {delta}
            <span className="sr-only"> {deltaLabel ?? t('kpi.deltaLabel')}</span>
          </span>
        )}
      </div>
      {trend && (
        <Sparkline
          values={trend}
          reference={status === 'normal' ? null : trendReference}
          color={SPARK_COLOR[status]}
          className="block h-9 w-full"
        />
      )}
      <div className="flex items-center justify-between gap-2 whitespace-nowrap text-meta text-text-3">
        <span className="truncate tabular">{reference}</span>
        <Badge tone={tone}>
          {statusShortWord(status) === statusWord(status) ? (
            statusWord(status)
          ) : (
            <>
              <span aria-hidden="true" title={statusWord(status)}>
                {statusShortWord(status)}
              </span>
              <span className="sr-only">{statusWord(status)}</span>
            </>
          )}
        </Badge>
      </div>
    </section>
  );
}
