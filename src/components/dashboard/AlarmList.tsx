import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { Alarm, CompartmentId } from '@/types';
import { Count } from '@/components/ui/Badge';
import { Card, CardHeader } from '@/components/ui/Card';
import { StatusIcon } from '@/components/ui/StatusIcon';
import { AlarmRow } from './AlarmRow';

export interface AlarmListProps {
  /** Unresolved alarms, already sorted. */
  alarms: Alarm[];
  compartmentNumbers: Record<CompartmentId, number>;
  now: number;
  onAcknowledge: (id: string) => void;
  onShowInTwin?: (alarm: Alarm) => void;
  /** Rows shown before "View all". */
  limit?: number;
  className?: string;
}

/** "Active alarms" card on the Overview. */
export function AlarmList({ alarms, compartmentNumbers, now, onAcknowledge, onShowInTwin, limit = 4, className }: AlarmListProps) {
  const [announcement, setAnnouncement] = useState('');
  const shown = alarms.slice(0, limit);

  const acknowledge = (id: string) => {
    const alarm = alarms.find((a) => a.id === id);
    onAcknowledge(id);
    if (alarm) setAnnouncement(`${alarm.title} in Compartment ${compartmentNumbers[alarm.compartmentId]} acknowledged.`);
  };

  return (
    <Card className={className} aria-labelledby="active-alarms-title">
      <CardHeader title="Active alarms" titleId="active-alarms-title">
        <Count>
          {alarms.length}
          <span className="sr-only"> unresolved</span>
        </Count>
        <Link
          to="/alarms"
          className="ml-auto inline-flex min-h-11 items-center gap-1 rounded-xs text-meta font-semibold text-brand-text no-underline hover:underline focus-ring-tight desktop:min-h-6"
        >
          View all
          <span className="sr-only"> alarms</span>
          <ChevronRight size={14} aria-hidden="true" />
        </Link>
      </CardHeader>

      {shown.length === 0 ? (
        <div className="flex items-center gap-3 px-5 py-6 text-text-2">
          <StatusIcon tone="ok" size={20} />
          No active alarms. Every compartment is within its limits.
        </div>
      ) : (
        <ul className="m-0 list-none p-0">
          {shown.map((a) => (
            <AlarmRow
              key={a.id}
              alarm={a}
              compartmentNumber={compartmentNumbers[a.compartmentId]}
              now={now}
              onAcknowledge={acknowledge}
              onShowInTwin={onShowInTwin}
            />
          ))}
        </ul>
      )}
      <div role="status" className="sr-only">
        {announcement}
      </div>
    </Card>
  );
}
