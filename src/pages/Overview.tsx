import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import type { Alarm, CompartmentId, MetricKey } from '@/types';
import { AlarmList } from '@/components/dashboard/AlarmList';
import { ClimateChart } from '@/components/dashboard/ClimateChart';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { LiveIndicator } from '@/components/dashboard/LiveIndicator';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { VentStatusPanel } from '@/components/dashboard/VentStatusPanel';
import { METRIC_ICONS } from '@/components/dashboard/icons';
import { Badge } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/button-styles';
import { actuatorsFor } from '@/data/actuators';
import { buildKpis, type Kpi } from '@/data/kpis';
import { METRICS } from '@/data/metrics';
import { COMPARTMENTS } from '@/data/site';
import { useClimate, useGreenhouse, useSelectedCompartment } from '@/hooks/useGreenhouse';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { isoWeek } from '@/lib/clock';
import { formatDelta, formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';

const COMPARTMENT_NUMBERS = Object.fromEntries(COMPARTMENTS.map((c) => [c.id, c.number])) as Record<CompartmentId, number>;

/** Footer text under each KPI value. */
function referenceText(kpi: Kpi): string {
  const { referenceKind: kind, reference: ref } = kpi.assessment;
  if (kind === 'off' || ref === null) return 'Dosing off · night';
  switch (kpi.metric) {
    case 'temperature':
      return `Target ${formatNumber(ref, 1)} °C`;
    case 'humidity':
      return `Limit ${formatNumber(ref)} %`;
    case 'window':
      return `Calc. ${formatNumber(ref)} %`;
    default:
      return `Target ${formatNumber(ref)}`;
  }
}

/** Tablet and small desktop: three cards on the first row, two wider ones below (design: 6-column grid). Five in a row from 1440 px. */
const TABLET_SPAN: Record<MetricKey, string> = {
  temperature: 'tablet:col-span-2',
  humidity: 'tablet:col-span-2',
  co2: 'tablet:col-span-2',
  light: 'tablet:col-span-3',
  window: 'tablet:col-span-3',
};

/** Unresolved alarms, newest first. The order stays stable when one is acknowledged, so the
 * next row's button never slides under the pointer. */
function unresolved(alarms: Alarm[]): Alarm[] {
  return alarms
    .filter((a) => a.status !== 'resolved')
    .sort((a, b) => b.startedAt - a.startedAt);
}

export function Overview() {
  useDocumentTitle('Overview');
  const { alarms, acknowledgeAlarm } = useGreenhouse();
  const { connected, updatedAt } = useClimate();
  const { compartment, setpoints, climate } = useSelectedCompartment();

  const kpis = useMemo(() => buildKpis(compartment.id, climate, setpoints), [compartment.id, climate, setpoints]);
  const openAlarms = useMemo(() => unresolved(alarms), [alarms]);
  const alarmCount = kpis.filter((k) => k.assessment.status === 'alarm').length;
  const warningCount = kpis.filter((k) => k.assessment.status === 'warning').length;

  return (
    <>
      <PageHeader
        eyebrow={`Compartment ${compartment.number} · ${compartment.crop} (${compartment.variety}) · Week ${isoWeek(updatedAt)}`}
        title="Overview"
        actions={
          <>
            <LiveIndicator connected={connected} updatedAt={updatedAt} />
            <div className="flex gap-3" role="group" aria-label="Compartment status">
              {alarmCount > 0 && <Badge tone="alarm">{alarmCount === 1 ? '1 alarm' : `${alarmCount} alarms`}</Badge>}
              {warningCount > 0 && <Badge tone="warning">{warningCount === 1 ? '1 warning' : `${warningCount} warnings`}</Badge>}
              {alarmCount + warningCount === 0 && <Badge tone="ok">All normal</Badge>}
            </div>
            <Link to="/climate" className={buttonClasses({ variant: 'secondary' })}>
              <SlidersHorizontal size={16} aria-hidden="true" />
              Adjust setpoints
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 tablet:grid-cols-6 wide:grid-cols-5">
        {kpis.map((kpi) => {
          const def = METRICS[kpi.metric];
          const Icon = METRIC_ICONS[kpi.metric];
          return (
            <KpiCard
              key={kpi.metric}
              className={cn(TABLET_SPAN[kpi.metric], 'wide:col-span-1')}
              label={def.label}
              icon={<Icon size={18} aria-hidden="true" />}
              status={connected ? kpi.assessment.status : 'loading'}
              value={formatNumber(kpi.value, def.decimals)}
              unit={def.unit}
              delta={formatDelta(kpi.delta, def.decimals)}
              reference={referenceText(kpi)}
              trend={kpi.spark}
              trendReference={kpi.assessment.reference}
            />
          );
        })}
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 desktop:grid-cols-3">
        <ClimateChart
          className="flex min-w-0 flex-col desktop:col-span-2"
          compartmentNumber={compartment.number}
          history={climate.history}
          setpoints={setpoints}
          state={connected ? 'ready' : 'loading'}
        />
        <div className="grid min-w-0 grid-cols-1 items-start gap-6 tablet:grid-cols-2 desktop:flex desktop:flex-col desktop:items-stretch">
          <AlarmList alarms={openAlarms} compartmentNumbers={COMPARTMENT_NUMBERS} now={updatedAt} onAcknowledge={acknowledgeAlarm} />
          <VentStatusPanel actuators={actuatorsFor(compartment.id, climate.current)} mode="automatic" />
        </div>
      </div>
    </>
  );
}
