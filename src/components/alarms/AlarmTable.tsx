import { forwardRef, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, MapPin } from 'lucide-react';
import type { Alarm, CompartmentId } from '@/types';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { alarmText } from '@/i18n/labels';
import { cn } from '@/lib/cn';
import { AlarmStatusBadge, SeverityBadge } from './AlarmBadges';
import { alarmRowText } from './alarm-text';

interface AlarmTableProps {
  alarms: Alarm[];
  now: number;
  compartmentLabel: (id: CompartmentId) => string;
  onAcknowledge: (id: string) => void;
  /** The alarm shown on the location map. */
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const th = 'whitespace-nowrap border-b border-border bg-surface-2 px-4 py-3 text-left text-caption font-semibold uppercase tracking-[0.04em] text-text-3';
const td = 'border-b border-border px-4 py-3 align-middle';

/** Alarm title as a button: selecting it shows the alarm on the location map. */
const LocateButton = forwardRef<HTMLButtonElement, { alarm: Alarm; selected: boolean; onSelect: (id: string) => void }>(function LocateButton(
  { alarm, selected, onSelect },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(alarm.id)}
      className="group/loc cursor-pointer rounded-xs border-0 bg-transparent p-0 text-left font-semibold text-text focus-ring-tight"
    >
      <span className="inline-flex items-center gap-1.5 group-hover/loc:underline">
        <MapPin size={14} aria-hidden="true" className="flex-none text-text-3" />
        {alarmText(alarm).title}
      </span>
    </button>
  );
});

/** Acknowledge for active alarms. Focus moves to the alarm title when the button goes away. */
function AckButton({ alarm, onAcknowledge, focusAfter }: { alarm: Alarm; onAcknowledge: (id: string) => void; focusAfter: RefObject<HTMLButtonElement | null> }) {
  const { t } = useTranslation('alarms');
  const ackRequested = useRef(false);
  useEffect(() => {
    if (alarm.status !== 'active' && ackRequested.current) {
      ackRequested.current = false;
      focusAfter.current?.focus();
    }
  }, [alarm.status, focusAfter]);

  if (alarm.status !== 'active') return null;
  return (
    <Button
      variant="secondary"
      size="sm"
      aria-label={t('table.acknowledgeLabel', { id: alarm.id, title: alarmText(alarm).title })}
      onClick={() => {
        ackRequested.current = true;
        onAcknowledge(alarm.id);
      }}
    >
      <Check size={16} aria-hidden="true" />
      {t('table.acknowledge')}
    </Button>
  );
}

function TableRow({ alarm: a, now, compartmentLabel, onAcknowledge, selected, onSelect }: Omit<AlarmTableProps, 'alarms' | 'selectedId'> & { alarm: Alarm; selected: boolean }) {
  const text = alarmRowText(a, now);
  const titleRef = useRef<HTMLButtonElement>(null);
  const bg = selected ? 'bg-brand-weak' : 'group-hover:bg-surface-2';
  return (
    <tr id={`alarm-${a.id}`} className="group">
      <td className={cn(td, bg)}>
        <SeverityBadge severity={a.severity} compact />
      </td>
      <td className={cn(td, bg)}>
        <LocateButton ref={titleRef} alarm={a} selected={selected} onSelect={onSelect} />
        <div className="text-meta text-text-3">
          {a.id} · {text.detail}
        </div>
        <div className="mt-0.5 text-meta text-text-2">
          {compartmentLabel(a.compartmentId)} · {text.started} · {text.duration}
        </div>
      </td>
      <td className={cn(td, bg)}>
        <AlarmStatusBadge status={a.status} />
        {text.byline && <div className="mt-1 text-meta text-text-3">{text.byline}</div>}
      </td>
      <td className={cn(td, bg, 'pl-2 text-right')}>
        <AckButton alarm={a} onAcknowledge={onAcknowledge} focusAfter={titleRef} />
      </td>
    </tr>
  );
}

/** Alarm log: severity, alarm (select to locate), status, actions. Phones use `AlarmCardList`. */
export function AlarmTable({ alarms, selectedId, ...rest }: AlarmTableProps) {
  const { t } = useTranslation('alarms');
  return (
    <table className="w-full table-fixed border-separate border-spacing-0">
      <caption className="sr-only">{t('table.caption')}</caption>
      <thead>
        <tr>
          <th scope="col" className={cn(th, 'w-[15%]')}>
            {t('table.severity')}
          </th>
          <th scope="col" className={cn(th, 'w-[43%]')}>
            {t('table.alarm')}
          </th>
          <th scope="col" className={cn(th, 'w-[20%]')}>
            {t('table.status')}
          </th>
          <th scope="col" className={cn(th, 'w-[22%] text-right')}>
            <span className="sr-only">{t('table.actions')}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {alarms.map((a) => (
          <TableRow key={a.id} alarm={a} selected={a.id === selectedId} {...rest} />
        ))}
      </tbody>
    </table>
  );
}

function CardItem({ alarm: a, now, compartmentLabel, onAcknowledge, selected, onSelect }: Omit<AlarmTableProps, 'alarms' | 'selectedId'> & { alarm: Alarm; selected: boolean }) {
  const text = alarmRowText(a, now);
  const titleRef = useRef<HTMLButtonElement>(null);
  return (
    <li className={cn('flex flex-col gap-2 border-b border-border p-4 last:border-b-0', selected && 'bg-brand-weak')}>
      <div className="flex flex-wrap items-center gap-2">
        <SeverityBadge severity={a.severity} />
        <AlarmStatusBadge status={a.status} />
      </div>
      <div>
        <LocateButton ref={titleRef} alarm={a} selected={selected} onSelect={onSelect} />
        <p className="m-0 text-meta text-text-3">
          {a.id} · {text.detail}
        </p>
        <p className="m-0 mt-0.5 text-meta text-text-2">
          {compartmentLabel(a.compartmentId)} · {text.started} · {text.duration}
        </p>
        {text.byline && <p className="m-0 mt-0.5 text-meta text-text-3">{text.byline}</p>}
      </div>
      {a.status === 'active' && (
        <div>
          <AckButton alarm={a} onAcknowledge={onAcknowledge} focusAfter={titleRef} />
        </div>
      )}
    </li>
  );
}

/** Phone layout: one card per alarm. */
export function AlarmCardList({ alarms, selectedId, ...rest }: AlarmTableProps) {
  const { t } = useTranslation('alarms');
  return (
    <ul className="m-0 list-none p-0" aria-label={t('table.listLabel')}>
      {alarms.map((a) => (
        <CardItem key={a.id} alarm={a} selected={a.id === selectedId} {...rest} />
      ))}
    </ul>
  );
}

function SkeletonCell({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={cn(td, className)}>{children}</td>;
}

/** Same columns as the table, with shimmer placeholders (design: AlarmsLoading). */
export function AlarmTableSkeleton({ rows = 6 }: { rows?: number }) {
  const { t } = useTranslation('alarms');
  return (
    <table className="w-full table-fixed border-separate border-spacing-0" aria-busy="true">
      <caption className="sr-only">{t('table.loadingCaption')}</caption>
      <thead>
        <tr>
          <th scope="col" className={cn(th, 'w-[15%]')}>{t('table.severity')}</th>
          <th scope="col" className={cn(th, 'w-[43%]')}>{t('table.alarm')}</th>
          <th scope="col" className={cn(th, 'w-[20%]')}>{t('table.status')}</th>
          <th scope="col" className={cn(th, 'w-[22%]')}>
            <span className="sr-only">{t('table.actions')}</span>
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
            <SkeletonCell><Skeleton width={100} height={24} className="block" /></SkeletonCell>
            <SkeletonCell><Skeleton width={110} height={32} className="ml-auto block" /></SkeletonCell>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
