import { History } from 'lucide-react';
import type { SetpointChange } from '@/types';
import { Card, CardHeader } from '@/components/ui/Card';
import { formatDayTime } from '@/lib/format';

interface SetpointHistoryProps {
  entries: SetpointChange[];
  now: number;
  className?: string;
}

/** Most recent setpoint changes for the compartment. */
export function SetpointHistory({ entries, now, className }: SetpointHistoryProps) {
  return (
    <Card aria-labelledby="history-title" className={className}>
      <CardHeader title="Recent setpoint changes" titleId="history-title" />
      {entries.length === 0 ? (
        <p className="m-0 px-5 py-4 text-text-3">No changes in the last 7 days.</p>
      ) : (
        <ol className="m-0 list-none px-5 pb-2 pt-1">
          {entries.map((e) => (
            <li key={e.id} className="flex gap-3 border-b border-border py-3 last:border-b-0">
              <History size={16} aria-hidden="true" className="mt-0.5 flex-none text-text-3" />
              <div className="min-w-0">
                <p className="m-0 font-medium">{e.summary}</p>
                <p className="m-0 text-meta text-text-3">
                  <time dateTime={new Date(e.at).toISOString()}>{formatDayTime(e.at, now)}</time> · {e.by}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
