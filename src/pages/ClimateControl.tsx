import { useMemo, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Clock } from 'lucide-react';
import type { Compartment, Reading, SetpointKey, Setpoints } from '@/types';
import { ConditionsCard } from '@/components/climate/ConditionsCard';
import { ConfirmSetpointsDialog } from '@/components/climate/ConfirmSetpointsDialog';
import { PendingChangesBar, PendingChangesCard } from '@/components/climate/PendingChanges';
import { SetpointHistory } from '@/components/climate/SetpointHistory';
import { SetpointRow } from '@/components/climate/SetpointRow';
import { TemperatureProfile } from '@/components/climate/TemperatureProfile';
import { LiveIndicator } from '@/components/dashboard/LiveIndicator';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader } from '@/components/ui/Card';
import { TabPanel, Tabs } from '@/components/ui/Tabs';
import { Toast } from '@/components/ui/Toast';
import { DAY_END, DAY_START, NIGHT_END, NIGHT_START, assess, isDosingPeriod } from '@/data/climate';
import { buildConditions } from '@/data/conditions';
import { SETPOINT_DEFINITIONS, describeDiff, pendingLabel } from '@/data/setpoints';
import { COMPARTMENTS } from '@/data/site';
import { useClimate, useGreenhouse, useSelectedCompartment } from '@/hooks/useGreenhouse';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useSetpointDraft } from '@/hooks/useSetpointDraft';
import { hourOfDay, isoWeek, MINUTE, siteNow } from '@/lib/clock';
import { formatClock, formatNumber, withUnit } from '@/lib/format';

type Section = 'setpoints' | 'heating' | 'ventilation' | 'screens' | 'co2';

const SECTIONS: ReadonlyArray<{ value: Section; label: string }> = [
  { value: 'setpoints', label: 'Setpoints' },
  { value: 'heating', label: 'Heating' },
  { value: 'ventilation', label: 'Ventilation' },
  { value: 'screens', label: 'Screens' },
  { value: 'co2', label: 'CO₂ dosing' },
];

const SENSORS: Record<Compartment['id'], string> = {
  c1: 'sensor boxes 1A and 1C',
  c2: 'sensor boxes 2B and 2D',
  c3: 'sensor boxes 3A and 3B',
  c4: 'sensor boxes 4A and 4C',
};

const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;

/** Live line under each setpoint label, e.g. "Now 20.8 °C (day period)". */
function liveContext(key: SetpointKey, id: Compartment['id'], r: Reading, sp: Setpoints): string {
  const h = hourOfDay(r.time);
  const temp = withUnit(formatNumber(r.temperature, 1), '°C');
  switch (key) {
    case 'dayTemp':
      return h >= DAY_START && h < DAY_END ? `Now ${temp} (day period)` : `Starts at ${hh(DAY_START)}`;
    case 'nightTemp':
      return h >= NIGHT_START || h < NIGHT_END ? `Now ${temp} (night period)` : `Starts at ${hh(NIGHT_START)}`;
    case 'humidityLimit': {
      const above = r.humidity > sp.humidityLimit;
      return `Now ${withUnit(formatNumber(r.humidity), '%')} · ${above ? 'above' : 'below'} limit`;
    }
    case 'co2Target': {
      const co2 = withUnit(formatNumber(r.co2), 'ppm');
      if (!isDosingPeriod(h)) return `Now ${co2} · dosing off at night`;
      return `Now ${co2} · ${assess(id, 'co2', r, sp).status === 'normal' ? 'dosing' : 'dosing paused'}`;
    }
  }
}

export function ClimateControl() {
  useDocumentTitle('Climate control');
  const { compartment } = useSelectedCompartment();
  const [section, setSection] = useState<Section>('setpoints');

  return (
    <>
      <ClimateHeader compartment={compartment} />
      <Tabs idPrefix="climate" label="Climate sections" items={SECTIONS} value={section} onChange={setSection} />
      <TabPanel idPrefix="climate" value={section}>
        {section === 'setpoints' ? (
          // Remount per compartment so a half-finished draft never carries over to another one.
          <SetpointsSection key={compartment.id} compartment={compartment} />
        ) : (
          <SectionPlaceholder title={SECTIONS.find((s) => s.value === section)?.label ?? ''} />
        )}
      </TabPanel>
    </>
  );
}

function ClimateHeader({ compartment }: { compartment: Compartment }) {
  const { connected, updatedAt } = useClimate();
  return (
    <PageHeader
      above={
        <nav aria-label="Breadcrumb">
          <ol className="m-0 flex list-none items-center gap-1.5 p-0 text-caption text-text-3">
            <li>
              <Link to="/climate" className="font-medium text-brand-text underline-offset-2 hover:underline focus-ring-tight">
                Climate
              </Link>
            </li>
            <li aria-hidden="true" className="flex">
              <ChevronRight size={14} />
            </li>
            <li aria-current="page">Compartment {compartment.number}</li>
          </ol>
        </nav>
      }
      title={`Compartment ${compartment.number} · ${compartment.crop} (${compartment.variety})`}
      description={`Week ${isoWeek(updatedAt)} · planted ${compartment.plantedOn} · ${formatNumber(compartment.areaHa, 1)} ha · climate computer in automatic control`}
      actions={
        <>
          <LiveIndicator connected={connected} updatedAt={updatedAt} prefix="Live ·" />
          <Badge tone="ok">Automatic control</Badge>
        </>
      }
    />
  );
}

function SectionPlaceholder({ title }: { title: string }) {
  return (
    <Card className="p-8 text-center">
      <h2 className="text-h3">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-text-3">
        Detailed {title.toLowerCase()} settings are outside the scope of this demo. The Setpoints tab is fully interactive.
      </p>
    </Card>
  );
}

function SetpointsSection({ compartment }: { compartment: Compartment }) {
  const { setpoints: allSetpoints, setpointHistory, alarms, applySetpoints } = useGreenhouse();
  const { connected, updatedAt, compartments } = useClimate();
  const saved = allSetpoints[compartment.id];
  const climate = compartments[compartment.id];
  const draft = useSetpointDraft(saved);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const setpointsHeadingRef = useRef<HTMLHeadingElement>(null);
  const focusAfterDialogRef = useRef<HTMLElement | null>(null);

  const humidityAlarmSince = alarms.find(
    (a) => a.compartmentId === compartment.id && a.metric === 'humidity' && a.status !== 'resolved',
  )?.startedAt;
  const tiles = useMemo(
    () => buildConditions(compartment.id, climate, saved, humidityAlarmSince),
    [compartment.id, climate, saved, humidityAlarmSince],
  );
  const history = useMemo(
    () => setpointHistory.filter((e) => e.compartmentId === compartment.id).slice(0, 4),
    [setpointHistory, compartment.id],
  );
  const lastChange = history[0];
  const errorCount = Object.keys(draft.errors).length;
  const others = COMPARTMENTS.filter((c) => c.id !== compartment.id).map((c) => c.number);

  const openReview = () => {
    focusAfterDialogRef.current = null; // Cancel returns focus to the button that opened it.
    setConfirmOpen(true);
  };

  const confirm = () => {
    applySetpoints(compartment.id, draft.values, draft.changes.map(describeDiff));
    // The review buttons are disabled once nothing is pending, so move focus to the section.
    focusAfterDialogRef.current = setpointsHeadingRef.current;
    setConfirmOpen(false);
    setToast(`Setpoints applied to Compartment ${compartment.number} · ${formatClock(siteNow())}`);
  };

  const closeToast = useCallback(() => setToast(null), []);

  const pendingProps = {
    changes: draft.changes,
    errorCount,
    crop: compartment.crop,
    onReview: openReview,
    onDiscard: draft.reset,
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 desktop:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-6 desktop:col-span-2">
        <ConditionsCard tiles={tiles} measuredAt={updatedAt} sensors={SENSORS[compartment.id]} loading={!connected} />

        <Card aria-labelledby="setpoints-title" className="overflow-hidden">
          <CardHeader
            title={
              <span ref={setpointsHeadingRef} tabIndex={-1} className="rounded-xs outline-none focus-visible:focus-ring-tight">
                Setpoints
              </span>
            }
            titleId="setpoints-title"
            subtitle="Changes are reviewed before they are sent to the climate computer."
          >
            {lastChange && (
              <Badge tone="neutral" icon={<Clock size={14} aria-hidden="true" />}>
                Last change {formatClock(lastChange.at)} · {lastChange.by}
              </Badge>
            )}
          </CardHeader>
          {SETPOINT_DEFINITIONS.map((def) => (
            <SetpointRow
              key={def.key}
              def={def}
              text={draft.text[def.key]}
              value={draft.values[def.key]}
              saved={saved[def.key]}
              context={liveContext(def.key, compartment.id, climate.current, saved)}
              error={draft.errors[def.key]}
              onTextChange={(text) => draft.setText(def.key, text)}
              onValueChange={(value) => draft.setValue(def.key, value)}
              onStep={(direction) => draft.step(def.key, direction)}
            />
          ))}
        </Card>
      </div>

      <div className="grid min-w-0 grid-cols-1 items-start gap-6 tablet:grid-cols-2 desktop:flex desktop:flex-col desktop:items-stretch">
        <PendingChangesCard {...pendingProps} className="hidden desktop:block" />
        <TemperatureProfile saved={saved} pending={draft.values} />
        <SetpointHistory entries={history} now={updatedAt} />
      </div>

      <PendingChangesBar {...pendingProps} className="desktop:hidden" />

      {/* One announcement for screen readers as the pending state changes. */}
      <p className="sr-only" role="status">
        {pendingLabel(draft.changes.length, errorCount)}
      </p>

      <ConfirmSetpointsDialog
        open={confirmOpen && draft.changes.length > 0}
        compartmentNumber={compartment.number}
        otherCompartments={others}
        changes={draft.changes}
        effectiveAt={siteNow() + MINUTE}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={confirm}
        finalFocusRef={focusAfterDialogRef}
      />
      <Toast open={toast !== null} onDismiss={closeToast}>
        {toast}
      </Toast>
    </div>
  );
}
