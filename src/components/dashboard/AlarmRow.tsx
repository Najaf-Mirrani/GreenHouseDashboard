import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import type { Alarm } from '@/types';
import { Button } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/button-styles';
import { StatusIcon } from '@/components/ui/StatusIcon';
import { TONE_LABEL, TONE_SOFT, TONE_TEXT, severityTone } from '@/components/ui/tone';
import { formatClock, formatDuration } from '@/lib/format';
import { cn } from '@/lib/cn';

export interface AlarmRowProps {
  alarm: Alarm;
  compartmentNumber: number;
  /** Current time, for "12 min ago". */
  now: number;
  onAcknowledge?: (id: string) => void;
  /** Where "Details" goes. */
  detailsHref?: string;
}

/** Alarm in a list · severity: alarm | warning | info · state: active | acknowledged | resolved. */
export function AlarmRow({ alarm, compartmentNumber, now, onAcknowledge, detailsHref }: AlarmRowProps) {
  const tone = severityTone(alarm.severity);
  const statusLineRef = useRef<HTMLParagraphElement>(null);
  const ackRequested = useRef(false);

  // After acknowledging, the button disappears: move focus to the confirmation so it isn't lost.
  useEffect(() => {
    if (alarm.status !== 'active' && ackRequested.current) {
      ackRequested.current = false;
      statusLineRef.current?.focus();
    }
  }, [alarm.status]);

  const detail = [alarm.reading, alarm.reference].filter(Boolean).join(', ');
  const when = alarm.status === 'resolved' ? formatClock(alarm.startedAt) : `${formatDuration(now - alarm.startedAt)} ago`;

  return (
    <li className="flex gap-3 border-b border-border px-5 py-3.5 last:border-b-0">
      <span className={cn('flex h-8 w-8 flex-none items-center justify-center rounded-md', TONE_SOFT[tone])}>
        <StatusIcon tone={tone} size={18} color="inherit" />
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn(alarm.status === 'active' ? 'font-semibold text-text' : 'font-medium text-text-2')}>
          {alarm.title} in Compartment {compartmentNumber}
        </p>
        <p className="mt-0.5 text-caption text-text-3">
          <span className={cn('font-semibold', TONE_TEXT[tone])}>{TONE_LABEL[tone]}</span> · {detail} · {when}
        </p>

        {alarm.status === 'active' ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {onAcknowledge && (
              <Button
                size="sm"
                onClick={() => {
                  ackRequested.current = true;
                  onAcknowledge(alarm.id);
                }}
                aria-label={`Acknowledge: ${alarm.title} in Compartment ${compartmentNumber}`}
              >
                <Check size={16} aria-hidden="true" />
                Acknowledge
              </Button>
            )}
            {detailsHref && (
              <Link
                to={detailsHref}
                className={buttonClasses({ variant: 'ghost', size: 'sm' })}
                aria-label={`Details: ${alarm.title} in Compartment ${compartmentNumber}`}
              >
                Details
              </Link>
            )}
          </div>
        ) : (
          <p ref={statusLineRef} tabIndex={-1} className="mt-1 flex items-center gap-1.5 text-caption text-text-3 outline-none focus-visible:underline">
            <Check size={14} aria-hidden="true" className="flex-none" />
            {alarm.status === 'acknowledged'
              ? `Acknowledged by ${alarm.acknowledgedBy ?? 'operator'}${alarm.acknowledgedAt ? ` at ${formatClock(alarm.acknowledgedAt)}` : ''}`
              : `${alarm.resolution ?? 'Resolved'}${alarm.resolvedAt ? ` at ${formatClock(alarm.resolvedAt)}` : ''}`}
          </p>
        )}
      </div>
    </li>
  );
}
