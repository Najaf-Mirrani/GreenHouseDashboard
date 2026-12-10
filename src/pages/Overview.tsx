import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, Bell } from 'lucide-react';
import type { Alarm, CompartmentId } from '@/types';
import { AlarmList } from '@/components/dashboard/AlarmList';
import { ClimateChart } from '@/components/dashboard/ClimateChart';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { LiveIndicator } from '@/components/dashboard/LiveIndicator';
import { METRIC_ICONS } from '@/components/dashboard/icons';
import { SiteTwin } from '@/components/twin/SiteTwin';
import { Badge, Count } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/button-styles';
import { StatusIcon } from '@/components/ui/StatusIcon';
import { statusTone } from '@/components/ui/tone';
import { buildKpis, type Kpi } from '@/data/kpis';
import { METRICS, metricUnit } from '@/data/metrics';
import { COMPARTMENTS, SITE } from '@/data/site';
import { isNight, suggestionFor } from '@/data/twin';
import { useClimate, useGreenhouse, useSelectedCompartment } from '@/hooks/useGreenhouse';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useSiteTwin, type CompartmentSummary } from '@/hooks/useSiteTwin';
import { useTwinView } from '@/hooks/useTwinView';
import { t, intlLocale } from '@/i18n';
import { compartmentName, cropName, metricLabel, statusWord } from '@/i18n/labels';
import { formatClock, formatDelta, formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';

const COMPARTMENT_NUMBERS = Object.fromEntries(COMPARTMENTS.map((c) => [c.id, c.number])) as Record<CompartmentId, number>;

/** "Thu 10 Dec" / "do 10 dec" in the current language. */
const headerDate = (ms: number) =>
  new Intl.DateTimeFormat(intlLocale(), { weekday: 'short', day: 'numeric', month: 'short' }).format(ms).replace(/[,.]/g, '');

/** Footer text under each KPI value. */
function referenceText(kpi: Kpi): string {
  const { referenceKind: kind, reference: ref } = kpi.assessment;
  if (kind === 'off' || ref === null) return t('overview:kpi.offAtNight');
  switch (kpi.metric) {
    case 'temperature':
      return t('overview:kpi.targetTemp', { value: formatNumber(ref, 1) });
    case 'humidity':
      return t('overview:kpi.limit', { value: formatNumber(ref) });
    case 'window':
      return t('overview:kpi.calc', { value: formatNumber(ref) });
    default:
      return t('overview:kpi.target', { value: formatNumber(ref) });
  }
}

/** Unresolved alarms, newest first. The order stays stable when one is acknowledged, so the
 * next row's button never slides under the pointer. */
function unresolved(alarms: Alarm[]): Alarm[] {
  return alarms.filter((a) => a.status !== 'resolved').sort((a, b) => b.startedAt - a.startedAt);
}

/** "2 compartments OK · C2 · humidity alarm · C4 · heating warning" */
function SiteHealth({ summaries }: { summaries: CompartmentSummary[] }) {
  const { t } = useTranslation('overview');
  const ok = summaries.filter((s) => s.status === 'normal').length;
  const issues = summaries
    .filter((s) => s.status !== 'normal')
    .sort((a, b) => (a.status === b.status ? 0 : a.status === 'alarm' ? -1 : 1));
  return (
    <ul className="m-0 flex list-none flex-wrap items-center gap-x-3.5 gap-y-1.5 p-0 text-body-lg leading-[22px] text-text-2">
      {ok > 0 && (
        <li className="inline-flex items-center gap-1.5">
          <StatusIcon tone="ok" size={16} />
          {t('health.ok', { count: ok })}
        </li>
      )}
      {issues.map((s) => {
        const text = t(s.status === 'alarm' ? 'health.alarm' : 'health.warning', { number: s.compartment.number, subject: s.issue });
        return (
          <li key={s.compartment.id} className="inline-flex items-center gap-1.5">
            <StatusIcon tone={statusTone(s.status)} size={16} />
            {s.status === 'alarm' ? <b className="text-text">{text}</b> : text}
          </li>
        );
      })}
    </ul>
  );
}

export function Overview() {
  const { t } = useTranslation('overview');
  useDocumentTitle(t('documentTitle'));
  const { alarms, acknowledgeAlarm, selectedId, selectCompartment } = useGreenhouse();
  const { connected, updatedAt, compartments } = useClimate();
  const { compartment, setpoints, climate } = useSelectedCompartment();
  const { summaries, byId, markers } = useSiteTwin();
  const [view, setView] = useTwinView();

  const kpis = useMemo(() => buildKpis(compartment.id, climate, setpoints), [compartment.id, climate, setpoints]);
  const openAlarms = useMemo(() => unresolved(alarms), [alarms]);
  const activeCount = alarms.filter((a) => a.status === 'active').length;
  const selected = byId[selectedId];
  const suggestion = useMemo(
    () => suggestionFor(compartment, compartments[compartment.id], setpoints, alarms),
    [compartment, compartments, setpoints, alarms],
  );
  const selTone = statusTone(selected.status);

  const showInTwin = (alarm: Alarm) => {
    selectCompartment(alarm.compartmentId);
    setView('3d');
    document.getElementById('twin-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-0 flex-[1_1_420px]">
          <div className="text-caption font-semibold uppercase tracking-[0.05em] text-text-3">
            {SITE.location} · {SITE.region} · {headerDate(updatedAt)} · <span className="tabular">{formatClock(updatedAt)}</span>
          </div>
          <h1 className="mb-1.5 mt-1 text-[32px] font-bold leading-10 tracking-[-0.02em]">{t('header.title')}</h1>
          <SiteHealth summaries={summaries} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <LiveIndicator connected={connected} updatedAt={updatedAt} />
          <Link to="/alarms" className={buttonClasses({ variant: 'secondary' })}>
            <Bell size={16} aria-hidden="true" />
            {t('header.alarms')}
            <Count>
              {activeCount}
              <span className="sr-only">{t('header.activeSr')}</span>
            </Count>
          </Link>
        </div>
      </div>

      <div id="twin-anchor" className="scroll-mt-24">
        <SiteTwin
          summaries={summaries}
          markers={markers}
          selectedId={selectedId}
          onSelect={selectCompartment}
          suggestion={suggestion}
          view={view}
          onViewChange={setView}
          time={updatedAt}
          night={isNight(updatedAt)}
        />
      </div>

      <section aria-labelledby="selected-title" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="selected-title" className="text-h2">
            {t('selected.title', { name: compartmentName(compartment), crop: cropName(compartment.crop), variety: compartment.variety })}
          </h2>
          <Badge tone={selTone}>{statusWord(selected.status)}</Badge>
          <span className="text-text-3">{selected.attention}</span>
          <Link
            to={`/climate?compartment=${compartment.id}`}
            className="ml-auto inline-flex min-h-11 items-center gap-1 rounded-xs text-body font-semibold text-brand-text no-underline hover:underline focus-ring-tight desktop:min-h-6"
          >
            {t('selected.openClimate')}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 tablet:grid-cols-6 wide:grid-cols-5">
          {kpis.map((kpi, i) => {
            const def = METRICS[kpi.metric];
            const Icon = METRIC_ICONS[kpi.metric];
            return (
              <KpiCard
                key={kpi.metric}
                className={cn(i < 3 ? 'tablet:col-span-2' : 'tablet:col-span-3', 'wide:col-span-1')}
                label={metricLabel(kpi.metric)}
                headingLevel="h3"
                size="lg"
                animateKey={compartment.id}
                icon={<Icon size={18} aria-hidden="true" />}
                status={connected ? kpi.assessment.status : 'loading'}
                value={formatNumber(kpi.value, def.decimals)}
                unit={metricUnit(kpi.metric)}
                delta={kpi.metric === 'co2' && kpi.assessment.referenceKind === 'off' ? '—' : formatDelta(kpi.delta, def.decimals)}
                reference={referenceText(kpi)}
                trend={kpi.spark}
                trendReference={kpi.assessment.reference}
              />
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-6 desktop:grid-cols-3">
        <ClimateChart
          className="flex min-w-0 flex-col desktop:col-span-2"
          compartmentNumber={compartment.number}
          history={climate.history}
          setpoints={setpoints}
          state={connected ? 'ready' : 'loading'}
        />
        <AlarmList
          alarms={openAlarms}
          compartmentNumbers={COMPARTMENT_NUMBERS}
          now={updatedAt}
          onAcknowledge={acknowledgeAlarm}
          onShowInTwin={showInTwin}
          className="min-w-0"
        />
      </div>
    </>
  );
}
