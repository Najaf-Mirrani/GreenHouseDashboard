import type { ComponentType } from 'react';
import type { ActuatorState } from '@/types';
import { SlidersHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatNumber } from '@/lib/format';
import { ScreenIcon, VentIcon } from './icons';

interface VentStatusPanelProps {
  actuators: ActuatorState[];
  mode: 'automatic' | 'manual';
  className?: string;
}

const ICON: Record<ActuatorState['kind'], ComponentType<{ size?: number }>> = { screen: ScreenIcon, vent: VentIcon };

function positionText({ kind, position }: ActuatorState): string {
  const p = Math.round(position);
  if (kind === 'screen') return p <= 0 ? 'Open' : `${formatNumber(p)} % closed`;
  return p <= 0 ? 'Closed' : `${formatNumber(p)} % open`;
}

/** "Screens & vents" card: current actuator positions. */
export function VentStatusPanel({ actuators, mode, className }: VentStatusPanelProps) {
  return (
    <Card className={className}>
      <CardHeader title="Screens & vents">
        <Badge tone="neutral" className="ml-auto" icon={<SlidersHorizontal size={14} aria-hidden="true" />}>
          {mode === 'automatic' ? 'Automatic' : 'Manual'}
        </Badge>
      </CardHeader>
      <ul className="m-0 flex list-none flex-col gap-4 px-5 pb-5 pt-4">
        {actuators.map((a) => {
          const Icon = ICON[a.kind];
          const text = positionText(a);
          return (
            <li key={a.id}>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-medium">
                  <span className="flex text-text-3">
                    <Icon size={16} />
                  </span>
                  {a.label}
                </span>
                <span className="font-semibold tabular">{text}</span>
              </div>
              <ProgressBar value={a.position} label={`${a.label}: ${text}`} className="mt-2" />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
