import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { Alarm, CompartmentId } from '@/types';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/cn';
import { AlarmStatusBadge, SeverityBadge } from './AlarmBadges';
import { alarmText, alarmTimeline } from './alarm-text';

interface AlarmTableProps {
  alarms: Alarm[];
  now: number;
  compartmentLabel: (id: CompartmentId) => string;
  onAcknowledge: (id: string) => void;
  /** Row ids with their details expanded. */
  expanded: ReadonlySet<string>;
  onToggleDetails: (id: string) => void;
  highlightId?: string | null;
}

/* Columns hidden below 1280 px are folded into the Alarm cell (design: AlarmsTablet). */
const WIDE = 'hidden desktop:table-cell';
const th = 'whitespace-nowrap border-b border-border bg-surface-2 px-4 py-3 text-left text-caption font-semibold uppercase tracking-[0.04em] text-text-3';
const td = 'border-b border-border px-4 py-3 align-middle';

function Timeline({ alarm, now }: { alarm: Alarm; now: number }) {
  return (
    <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-2 text-meta tablet:grid-cols-4">
      {alarmTimeline(alarm, now).map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="text-caption text-text-3">{item.label}</dt>
          <dd className="m-0 font-medium tabular">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Acknowledge for open alarms, Details for the rest. `sm` buttons grow to 44 px below 1280 px.
 * Focus moves to Details when Acknowledge goes away.
 */
function RowActions({
  alarm,
  isExpanded,
  detailsId,
  onAcknowledge,
  onToggleDetails,
}: {
  alarm: Alarm;
  isExpanded: boolean;
  detailsId: string;
  onAcknowledge: (id: string) => void;
  onToggleDetails: (id: string) => void;
}) {
  const detailsRef = useRef<HTMLButtonElement>(null);
  const ackRequested = useRef(false);

  useEffect(() => {
    if (alarm.status !== 'active' && ackRequested.current) {
      ackRequested.current = false;
      detailsRef.current?.focus();
    }
  }, [alarm.status]);

  if (alarm.status === 'active') {
    return (
      <Button
        variant="secondary"
        size="sm"
        aria-label={`Acknowledge ${alarm.id}: ${alarm.title}`}
        onClick={() => {
          ackRequested.current = true;
          onAcknowledge(alarm.id);
        }}
      >
        <Check size={16} aria-hidden="true" />
        Acknowledge
      </Button>
    );
  }
  return (
    <Button
      ref={detailsRef}
      variant="ghost"
      size="sm"
      aria-expanded={isExpanded}
      aria-controls={detailsId}
      aria-label={`Details for ${alarm.id}: ${alarm.title}`}
      onClick={() => onToggleDetails(alarm.id)}
    >
      Details
      <ChevronDown size={16} aria-hidden="true" className={cn('transition-transform', isExpanded && 'rotate-180')} />
    </Button>
  );
}

/** Alarm log table: 7 columns from 1280 px, 4 on tablet. Phones use `AlarmCardList`. */
export function AlarmTable({ alarms, now, compartmentLabel, onAcknowledge, expanded, onToggleDetails, highlightId }: AlarmTableProps) {
  return (
    <table className="w-full table-fixed border-separate border-spacing-0">
      <caption className="sr-only">Alarms, newest first</caption>
      <thead>
        <tr>
          <th scope="col" className={cn(th, 'w-[17%] desktop:w-[10%]')}>
            Severity
          </th>
          <th scope="col" className={cn(th, 'w-[41%] desktop:w-[25%]')}>
            Alarm
          </th>
          <th scope="col" className={cn(th, WIDE, 'w-[11%]')}>
            Compartment
          </th>
          <th scope="col" className={cn(th, 'w-[20%] desktop:w-[17%]')}>
            Status
          </th>
          <th scope="col" className={cn(th, WIDE, 'w-[11%]')} aria-sort="descending">
            Started <span aria-hidden="true">↓</span>
          </th>
          <th scope="col" className={cn(th, WIDE, 'w-[9%]')}>
            Duration
          </th>
          <th scope="col" className={cn(th, 'w-[22%] text-right desktop:w-[17%]')}>
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {alarms.map((a) => {
          const t = alarmText(a, now);
          const isExpanded = expanded.has(a.id);
          const detailsId = `alarm-details-${a.id}`;
          const highlighted = a.id === highlightId;
          const rowBg = highlighted ? 'bg-info-bg' : 'group-hover:bg-surface-2';
          return (
            <Fragment key={a.id}>
              <tr id={`alarm-${a.id}`} className="group">
                <td className={cn(td, rowBg)}>
                  <SeverityBadge severity={a.severity} />
                </td>
                <td className={cn(td, rowBg)}>
                  <div className="font-semibold">{a.title}</div>
                  <div className="text-meta text-text-3">
                    {a.id} · {t.detail}
                  </div>
                  <div className="mt-0.5 text-meta text-text-2 desktop:hidden">
                    {compartmentLabel(a.compartmentId)} · {t.started} · {t.duration}
                  </div>
                </td>
                <td className={cn(td, rowBg, WIDE, 'whitespace-nowrap')}>{compartmentLabel(a.compartmentId)}</td>
                <td className={cn(td, rowBg)}>
                  <AlarmStatusBadge status={a.status} />
                  {t.byline && <div className="mt-1 text-meta text-text-3">{t.byline}</div>}
                </td>
                <td className={cn(td, rowBg, WIDE, 'whitespace-nowrap tabular')}>{t.started}</td>
                <td className={cn(td, rowBg, WIDE, 'whitespace-nowrap tabular')}>{t.duration}</td>
                <td className={cn(td, rowBg, 'pl-2 text-right')}>
                  <RowActions alarm={a} isExpanded={isExpanded} detailsId={detailsId} onAcknowledge={onAcknowledge} onToggleDetails={onToggleDetails} />
                </td>
              </tr>
              {isExpanded && (
                <tr id={detailsId}>
                  <td colSpan={7} className={cn(td, 'bg-surface-2 px-4 py-4 tablet:pl-[calc(17%+16px)] desktop:pl-[calc(10%+16px)]')}>
                    <Timeline alarm={a} now={now} />
                  </td>
                </tr>
              )}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
}

/** Phone layout: one card per alarm. */
export function AlarmCardList({ alarms, now, compartmentLabel, onAcknowledge, expanded, onToggleDetails, highlightId }: AlarmTableProps) {
  return (
    <ul className="m-0 list-none p-0" aria-label="Alarms, newest first">
      {alarms.map((a) => {
        const t = alarmText(a, now);
        const isExpanded = expanded.has(a.id);
        const detailsId = `alarm-card-details-${a.id}`;
        return (
          <li key={a.id} className={cn('flex flex-col gap-2 border-b border-border p-4 last:border-b-0', a.id === highlightId && 'bg-info-bg')}>
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={a.severity} />
              <AlarmStatusBadge status={a.status} />
            </div>
            <div>
              <p className="m-0 font-semibold">{a.title}</p>
              <p className="m-0 text-meta text-text-3">
                {a.id} · {t.detail}
              </p>
              <p className="m-0 mt-0.5 text-meta text-text-2">
                {compartmentLabel(a.compartmentId)} · {t.started} · {t.duration}
              </p>
              {t.byline && <p className="m-0 mt-0.5 text-meta text-text-3">{t.byline}</p>}
            </div>
            <div>
              <RowActions alarm={a} isExpanded={isExpanded} detailsId={detailsId} onAcknowledge={onAcknowledge} onToggleDetails={onToggleDetails} />
            </div>
            {isExpanded && (
              <div id={detailsId} className="rounded-md bg-surface-2 p-3">
                <Timeline alarm={a} now={now} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function SkeletonCell({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={cn(td, className)}>{children}</td>;
}

/** Same columns as the table, with shimmer placeholders (design: AlarmsLoading). */
export function AlarmTableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <table className="w-full table-fixed border-separate border-spacing-0" aria-busy="true">
      <caption className="sr-only">Loading alarms</caption>
      <thead>
        <tr>
          <th scope="col" className={cn(th, 'w-[17%] desktop:w-[10%]')}>Severity</th>
          <th scope="col" className={cn(th, 'w-[41%] desktop:w-[25%]')}>Alarm</th>
          <th scope="col" className={cn(th, WIDE, 'w-[11%]')}>Compartment</th>
          <th scope="col" className={cn(th, 'w-[20%] desktop:w-[17%]')}>Status</th>
          <th scope="col" className={cn(th, WIDE, 'w-[11%]')}>Started</th>
          <th scope="col" className={cn(th, WIDE, 'w-[9%]')}>Duration</th>
          <th scope="col" className={cn(th, 'w-[22%] desktop:w-[17%]')}>
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }, (_, i) => (
          <tr key={i}>
            <SkeletonCell><Skeleton width={76} height={24} className="block" /></SkeletonCell>
            <SkeletonCell>
              <Skeleton width="70%" height={14} className="block" />
              <Skeleton width="50%" height={12} className="mt-2 block" />
            </SkeletonCell>
            <SkeletonCell className={WIDE}><Skeleton width={80} height={14} className="block" /></SkeletonCell>
            <SkeletonCell><Skeleton width={100} height={24} className="block" /></SkeletonCell>
            <SkeletonCell className={WIDE}><Skeleton width={90} height={14} className="block" /></SkeletonCell>
            <SkeletonCell className={WIDE}><Skeleton width={48} height={14} className="block" /></SkeletonCell>
            <SkeletonCell><Skeleton width={110} height={32} className="ml-auto block" /></SkeletonCell>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
