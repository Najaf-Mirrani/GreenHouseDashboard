import { useEffect, useRef } from 'react';
import { Check, MapPin } from 'lucide-react';
import type { Alarm } from '@/types';
import { Button } from '@/components/ui/Button';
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
  /** Select the alarm's compartment in the twin. */
  onShowInTwin?: (alarm: Alarm) => void;
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** "Alarm · 87 % RH, limit 85 % · sensor box 2B · 12 min ago" */
function metaText(alarm: Alarm, now: number): string {
  const parts = [[alarm.reading, alarm.reference].filter(Boolean).join(', ')];
  const place = alarm.note ?? (alarm.location?.twin ? lowerFirst(alarm.location.twin.device) : undefined);
  if (alarm.status === 'acknowledged') {
    parts.push(`acknowledged by ${alarm.acknowledgedBy ?? 'operator'}`);
  } else {
    if (place) parts.push(place);
    parts.push(alarm.status === 'resolved' ? formatClock(alarm.startedAt) : `${formatDuration(now - alarm.startedAt)} ago`);
  }
  return parts.join(' · ');
}

/** Alarm in a list · severity: alarm | warning | info · state: active | acknowledged | resolved. */
export function AlarmRow({ alarm, compartmentNumber, now, onAcknowledge, onShowInTwin }: AlarmRowProps) {
  const tone = severityTone(alarm.severity);
  const locateRef = useRef<HTMLButtonElement>(null);
  const ackRequested = useRef(false);

  // After acknowledging, the button disappears: keep focus in the row on "Show in twin".
  useEffect(() => {
    if (alarm.status !== 'active' && ackRequested.current) {
      ackRequested.current = false;
      locateRef.current?.focus();
    }
  }, [alarm.status]);

  const where = `${alarm.title} in Compartment ${compartmentNumber}`;

  return (
    <li className="flex gap-3 border-b border-border px-5 py-3.5 last:border-b-0">
      <span className={cn('flex h-8 w-8 flex-none items-center justify-center rounded-md', TONE_SOFT[tone])}>
        <StatusIcon tone={tone} size={18} color="inherit" />
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn(alarm.status === 'active' ? 'font-semibold text-text' : 'font-medium text-text-2')}>{where}</p>
        <p className="mt-0.5 text-caption text-text-3">
          <span className={cn('font-semibold', TONE_TEXT[tone])}>{TONE_LABEL[tone]}</span> · {metaText(alarm, now)}
        </p>

        {alarm.status !== 'resolved' && (
          <div className="mt-2 flex flex-wrap gap-2">
            {alarm.status === 'active' && onAcknowledge && (
              <Button
                size="sm"
                onClick={() => {
                  ackRequested.current = true;
                  onAcknowledge(alarm.id);
                }}
                aria-label={`Acknowledge: ${where}`}
              >
                <Check size={16} aria-hidden="true" />
                Acknowledge
              </Button>
            )}
            {onShowInTwin && (
              <Button ref={locateRef} variant="ghost" size="sm" onClick={() => onShowInTwin(alarm)} aria-label={`Show in twin: ${where}`}>
                <MapPin size={16} aria-hidden="true" />
                Show in twin
              </Button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}
