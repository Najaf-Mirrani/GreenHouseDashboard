import { Bell, CircleCheck, Eye } from 'lucide-react';
import type { AlarmSeverity, AlarmStatus } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { severityTone } from '@/components/ui/tone';
import { t } from '@/i18n';
import { severityWord } from '@/i18n/labels';
import { statusLabel } from './alarm-text';

/**
 * `compact` is for the narrow severity column of the table: where a language's word is too long
 * (Dutch "Waarschuwing"), it shows a short form and keeps the full word for screen readers.
 */
export function SeverityBadge({ severity, compact }: { severity: AlarmSeverity; compact?: boolean }) {
  const full = severityWord(severity);
  const short = compact ? t(`alarms:severityShort.${severity}`) : full;
  return (
    <Badge tone={severityTone(severity)}>
      {short === full ? (
        full
      ) : (
        <>
          <span aria-hidden="true" title={full}>
            {short}
          </span>
          <span className="sr-only">{full}</span>
        </>
      )}
    </Badge>
  );
}

/** Each status has its own icon so it never relies on colour. */
export function AlarmStatusBadge({ status }: { status: AlarmStatus }) {
  if (status === 'active') {
    return (
      <Badge tone="active" icon={<Bell size={14} aria-hidden="true" />}>
        {statusLabel(status)}
      </Badge>
    );
  }
  if (status === 'acknowledged') {
    return (
      <Badge tone="neutral" icon={<Eye size={14} aria-hidden="true" />}>
        {statusLabel(status)}
      </Badge>
    );
  }
  return (
    <Badge tone="neutral" icon={<CircleCheck size={14} aria-hidden="true" />} className="text-text-3">
      {statusLabel(status)}
    </Badge>
  );
}
