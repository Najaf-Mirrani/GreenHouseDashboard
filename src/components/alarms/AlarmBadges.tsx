import { Bell, CircleCheck, Eye } from 'lucide-react';
import type { AlarmSeverity, AlarmStatus } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { TONE_LABEL, severityTone } from '@/components/ui/tone';

export function SeverityBadge({ severity }: { severity: AlarmSeverity }) {
  const tone = severityTone(severity);
  return <Badge tone={tone}>{TONE_LABEL[tone]}</Badge>;
}

/** Each status has its own icon so it never relies on colour. */
export function AlarmStatusBadge({ status }: { status: AlarmStatus }) {
  if (status === 'active') {
    return (
      <Badge tone="active" icon={<Bell size={14} aria-hidden="true" />}>
        Active
      </Badge>
    );
  }
  if (status === 'acknowledged') {
    return (
      <Badge tone="neutral" icon={<Eye size={14} aria-hidden="true" />}>
        Acknowledged
      </Badge>
    );
  }
  return (
    <Badge tone="neutral" icon={<CircleCheck size={14} aria-hidden="true" />} className="text-text-3">
      Resolved
    </Badge>
  );
}
