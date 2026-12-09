import type { ConditionTile } from '@/data/conditions';
import { Card, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusIcon } from '@/components/ui/StatusIcon';
import { TONE_LABEL, statusTone } from '@/components/ui/tone';
import { formatTime } from '@/lib/format';
import { cn } from '@/lib/cn';

const TILE_TONE = {
  normal: 'bg-surface-2 border-border',
  warning: 'bg-warn-bg border-warn-border',
  alarm: 'bg-alarm-bg border-alarm-border',
} as const;

function Tile({ tile }: { tile: ConditionTile }) {
  const tone = tile.status ? statusTone(tile.status) : null;
  return (
    <div className={cn('flex min-w-0 flex-col gap-1 rounded-md border px-3.5 py-3', TILE_TONE[tile.status ?? 'normal'])}>
      <dt className="text-caption font-medium text-text-2">{tile.label}</dt>
      <dd className="flex items-baseline gap-1">
        <span className="text-stat font-semibold tracking-[-0.01em] tabular">{tile.value}</span>
        <span className="text-meta font-medium text-text-3">{tile.unit}</span>
        {tone && (
          <span className="ml-auto self-center">
            <StatusIcon tone={tone} size={16} />
            <span className="sr-only">, status {TONE_LABEL[tone].toLowerCase()}</span>
          </span>
        )}
      </dd>
      <dd className="text-caption text-text-3">{tile.note}</dd>
    </div>
  );
}

interface ConditionsCardProps {
  tiles: ConditionTile[];
  measuredAt: number;
  sensors: string;
  loading?: boolean;
}

/** Live measurements around the setpoints: 4 columns on desktop, 3 on tablet, 2 on phones. */
export function ConditionsCard({ tiles, measuredAt, sensors, loading }: ConditionsCardProps) {
  return (
    <Card aria-labelledby="conditions-title">
      <CardHeader title="Current conditions" titleId="conditions-title">
        <span className="ml-auto text-caption text-text-3">
          {loading ? 'Connecting…' : `Measured ${formatTime(measuredAt)} · ${sensors}`}
        </span>
      </CardHeader>
      {loading ? (
        <div className="grid grid-cols-2 gap-3 p-4 tablet:grid-cols-3 tablet:gap-4 tablet:p-5 desktop:grid-cols-4" aria-busy="true">
          {tiles.map((t) => (
            <Skeleton key={t.id} height={88} className="block rounded-md" />
          ))}
        </div>
      ) : (
        <dl className="m-0 grid grid-cols-2 gap-3 p-4 tablet:grid-cols-3 tablet:gap-4 tablet:p-5 desktop:grid-cols-4">
          {tiles.map((t) => (
            <Tile key={t.id} tile={t} />
          ))}
        </dl>
      )}
    </Card>
  );
}
