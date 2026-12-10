import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Compartment, CompartmentId, Reading, SetpointKey, Setpoints } from '@/types';
import { ConditionsCard } from '@/components/climate/ConditionsCard';
import { ConfirmSetpointsDialog } from '@/components/climate/ConfirmSetpointsDialog';
import { PendingChangesBar, PendingChangesCard } from '@/components/climate/PendingChanges';
import { SetpointRow } from '@/components/climate/SetpointRow';
import { CompartmentTwin, PredictionCells, type TwinMode } from '@/components/twin/CompartmentTwin';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader } from '@/components/ui/Card';
import { StatusIcon } from '@/components/ui/StatusIcon';
import { Toast } from '@/components/ui/Toast';
import { statusTone } from '@/components/ui/tone';
import { DAY_END, DAY_START, NIGHT_END, NIGHT_START, assess, isDosingPeriod } from '@/data/climate';
import { buildConditions } from '@/data/conditions';
import { SETPOINT_DEFINITIONS, pendingLabel } from '@/data/setpoints';
import { COMPARTMENTS } from '@/data/site';
import { SENSOR_BOXES, isNight, openAlarmsFor, predictEffect, suggestedSetpoints } from '@/data/twin';
import { useClimate, useGreenhouse, useSelectedCompartment } from '@/hooks/useGreenhouse';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useSetpointDraft } from '@/hooks/useSetpointDraft';
import { useSiteTwin } from '@/hooks/useSiteTwin';
import { hourOfDay, isoWeek, MINUTE, siteNow } from '@/lib/clock';
import { formatClock, formatNumber, withUnit, formatMonthDay } from '@/lib/format';
import { cn } from '@/lib/cn';
import { t } from '@/i18n';
import { compartmentName, cropName, statusWord } from '@/i18n/labels';

/** The six condition tiles shown next to the twin, in the design's order. */
const CONDITION_TILES = ['air', 'rh', 'co2', 'head', 'dew', 'hd'];

const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;

const isCompartmentId = (v: string | null): v is CompartmentId => COMPARTMENTS.some((c) => c.id === v);

/** Live line under each setpoint label, e.g. "Now 20.8 °C (day period)". */
function liveContext(key: SetpointKey, id: Compartment['id'], r: Reading, sp: Setpoints): string {
  const h = hourOfDay(r.time);
  const temp = withUnit(formatNumber(r.temperature, 1), '°C');
  switch (key) {
    case 'dayTemp':
      return h >= DAY_START && h < DAY_END
        ? t('climate:setpoints.context.dayNow', { temp })
        : t('climate:setpoints.context.startsAt', { time: hh(DAY_START) });
    case 'nightTemp':
      return h >= NIGHT_START || h < NIGHT_END
        ? t('climate:setpoints.context.nightNow', { temp })
        : t('climate:setpoints.context.startsAt', { time: hh(NIGHT_START) });
    case 'humidityLimit': {
      const value = withUnit(formatNumber(r.humidity), '%');
      return r.humidity > sp.humidityLimit
        ? t('climate:setpoints.context.humidityAbove', { value })
        : t('climate:setpoints.context.humidityBelow', { value });
    }
    case 'co2Target': {
      const value = withUnit(formatNumber(r.co2), 'ppm');
      if (!isDosingPeriod(h)) return t('climate:setpoints.context.co2Night', { value });
      return assess(id, 'co2', r, sp).status === 'normal'
        ? t('climate:setpoints.context.co2Dosing', { value })
        : t('climate:setpoints.context.co2Paused', { value });
    }
  }
}

export function ClimateControl() {
  const { t } = useTranslation('climate');
  useDocumentTitle(t('documentTitle'));
  const { compartment } = useSelectedCompartment();
  const { selectCompartment } = useGreenhouse();
  const [params, setParams] = useSearchParams();

  // Links from the Overview: ?compartment=c2 selects it, &suggestion=humidity prefills the assistant's values once.
  const [prefillFor, setPrefillFor] = useState<CompartmentId | null>(() => {
    const id = params.get('compartment');
    return isCompartmentId(id) && params.get('suggestion') === 'humidity' ? id : null;
  });
  // The router updates the URL asynchronously: remember which query was handled so it runs once.
  const handledQuery = useRef<string | null>(null);
  useEffect(() => {
    const query = params.toString();
    if (!params.has('compartment') && !params.has('suggestion')) return;
    if (handledQuery.current === query) return;
    handledQuery.current = query;
    const id = params.get('compartment');
    if (isCompartmentId(id)) selectCompartment(id);
    setParams({}, { replace: true });
  }, [params, selectCompartment, setParams]);

  return (
    <>
      <ClimateHeader compartment={compartment} onSelect={selectCompartment} />
      {/* Remount per compartment so a half-finished draft never carries over to another one. */}
      <SetpointsSection
        key={compartment.id}
        compartment={compartment}
        prefill={prefillFor === compartment.id}
        onPrefillUsed={() => setPrefillFor(null)}
      />
    </>
  );
}

function ClimateHeader({ compartment, onSelect }: { compartment: Compartment; onSelect: (id: CompartmentId) => void }) {
  const { t } = useTranslation('climate');
  const { updatedAt } = useClimate();
  const { byId } = useSiteTwin();
  const name = compartmentName(compartment);
  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="min-w-0 flex-[1_1_380px]">
        <nav aria-label={t('header.breadcrumb')}>
          <ol className="m-0 flex list-none items-center gap-1.5 p-0 text-caption text-text-3">
            <li>
              <Link to="/climate" className="font-medium text-brand-text underline-offset-2 hover:underline focus-ring-tight">
                {t('header.climate')}
              </Link>
            </li>
            <li aria-hidden="true" className="flex">
              <ChevronRight size={12} />
            </li>
            <li aria-current="page">{name}</li>
          </ol>
        </nav>
        <h1 className="mt-1 text-h1">
          {t('header.title', { compartment: name, crop: cropName(compartment.crop), variety: compartment.variety })}
        </h1>
        <p className="mt-1 text-text-3">
          {t('header.meta', {
            week: isoWeek(updatedAt),
            date: formatMonthDay(compartment.plantedOn.month, compartment.plantedOn.day),
            area: formatNumber(compartment.areaHa, 1),
          })}
        </p>
      </div>
      <div role="group" aria-label={t('header.compartmentGroup')} className="inline-flex max-w-full flex-wrap rounded-md border border-border bg-surface-2 p-[3px]">
        {COMPARTMENTS.map((c) => {
          const status = byId[c.id].status;
          const on = c.id === compartment.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              aria-label={t('header.compartmentButton', { compartment: compartmentName(c), crop: cropName(c.crop), status: statusWord(status) })}
              onClick={() => onSelect(c.id)}
              className={cn(
                'inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-sm border-0 px-3 text-meta font-semibold transition-colors focus-ring-tight desktop:h-8',
                on ? 'bg-surface text-text shadow-sm' : 'bg-transparent text-text-2 hover:text-text',
              )}
            >
              <StatusIcon tone={statusTone(status)} size={16} />
              C{c.number}<span className="hidden desktop:inline"> {cropName(c.crop)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface SetpointsSectionProps {
  compartment: Compartment;
  /** Start the draft with the climate assistant's suggestion. */
  prefill: boolean;
  onPrefillUsed: () => void;
}

function SetpointsSection({ compartment, prefill, onPrefillUsed }: SetpointsSectionProps) {
  const { t } = useTranslation('climate');
  const { setpoints: allSetpoints, setpointHistory, alarms, applySetpoints } = useGreenhouse();
  const { connected, updatedAt, compartments } = useClimate();
  const { byId } = useSiteTwin();
  const saved = allSetpoints[compartment.id];
  const climate = compartments[compartment.id];
  const [initial] = useState(() => (prefill ? suggestedSetpoints(saved) : undefined));
  const draft = useSetpointDraft(saved, initial);
  const [mode, setMode] = useState<TwinMode>(initial ? 'preview' : 'live');

  useEffect(() => {
    if (prefill) onPrefillUsed();
  }, [prefill, onPrefillUsed]);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const setpointsHeadingRef = useRef<HTMLHeadingElement>(null);
  const focusAfterDialogRef = useRef<HTMLElement | null>(null);

  const openAlarms = useMemo(() => openAlarmsFor(compartment.id, alarms), [compartment.id, alarms]);
  const humidityAlarmSince = openAlarms.find((a) => a.metric === 'humidity')?.startedAt;
  const tiles = useMemo(() => {
    const all = buildConditions(compartment.id, climate, saved, humidityAlarmSince);
    return CONDITION_TILES.flatMap((id) => all.filter((t) => t.id === id));
  }, [compartment.id, climate, saved, humidityAlarmSince]);
  const reading = climate.current;
  const prediction = useMemo(() => predictEffect(compartment.id, reading, saved, draft.values), [compartment.id, reading, saved, draft.values]);
  const lastChange = useMemo(
    () => setpointHistory.find((e) => e.compartmentId === compartment.id),
    [setpointHistory, compartment.id],
  );
  const errorCount = Object.keys(draft.errors).length;
  const changeCount = draft.changes.length;
  const others = COMPARTMENTS.filter((c) => c.id !== compartment.id).map((c) => c.number);
  const [boxA, boxB] = SENSOR_BOXES[compartment.id];

  const openReview = () => {
    focusAfterDialogRef.current = null; // Cancel returns focus to the button that opened it.
    setConfirmOpen(true);
  };

  const confirm = () => {
    applySetpoints(
      compartment.id,
      draft.values,
      draft.changes.map((c) => ({ key: c.key, from: saved[c.key], to: draft.values[c.key] })),
    );
    // The review buttons are disabled once nothing is pending, so move focus to the section.
    focusAfterDialogRef.current = setpointsHeadingRef.current;
    setConfirmOpen(false);
    setMode('live');
    setToast(t('setpoints.applied', { compartment: compartmentName(compartment), time: formatClock(siteNow()) }));
  };

  const discard = () => {
    draft.reset();
    setMode('live');
  };

  const closeToast = useCallback(() => setToast(null), []);

  const pendingProps = {
    changes: draft.changes,
    errorCount,
    crop: compartment.crop,
    onReview: openReview,
    onDiscard: discard,
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 desktop:grid-cols-12 desktop:grid-rows-[auto_1fr]">
      <div className="min-w-0 desktop:col-span-7 desktop:row-start-1">
        <CompartmentTwin
          compartment={compartment}
          status={byId[compartment.id].status}
          reading={climate.current}
          alarms={openAlarms}
          prediction={prediction}
          humidityLimit={saved.humidityLimit}
          changeCount={changeCount}
          mode={mode}
          onModeChange={setMode}
          night={isNight(updatedAt)}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-6 desktop:col-span-5 desktop:col-start-8 desktop:row-span-2 desktop:row-start-1">
        <Card aria-labelledby="setpoints-title" className="overflow-hidden">
          <CardHeader
            title={
              <span ref={setpointsHeadingRef} tabIndex={-1} className="rounded-xs outline-none focus-visible:focus-ring-tight">
                {t('setpoints.title')}
              </span>
            }
            titleId="setpoints-title"
            subtitle={t('setpoints.subtitle')}
          >
            {lastChange && (
              <Badge tone="neutral" icon={<Clock size={14} aria-hidden="true" />}>
                {t('setpoints.lastChange', { time: formatClock(lastChange.at), by: lastChange.by })}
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
              onTextChange={(text) => {
                draft.setText(def.key, text);
                setMode('preview');
              }}
              onValueChange={(value) => {
                draft.setValue(def.key, value);
                setMode('preview');
              }}
              onStep={(direction) => {
                draft.step(def.key, direction);
                setMode('preview');
              }}
            />
          ))}
        </Card>
        <PendingChangesCard {...pendingProps} className="hidden desktop:block" />
      </div>

      <div className="min-w-0 desktop:col-span-7 desktop:row-start-2">
        <ConditionsCard tiles={tiles} measuredAt={updatedAt} sensors={t('conditions.sensors', { a: boxA, b: boxB })} loading={!connected} />
      </div>

      <PendingChangesBar {...pendingProps} className="desktop:hidden" />

      {/* One announcement for screen readers as the pending state changes. */}
      <p className="sr-only" role="status">
        {pendingLabel(changeCount, errorCount)}
      </p>

      <ConfirmSetpointsDialog
        open={confirmOpen && changeCount > 0}
        compartmentNumber={compartment.number}
        otherCompartments={others}
        changes={draft.changes}
        effectiveAt={siteNow() + MINUTE}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={confirm}
        prediction={<PredictionCells prediction={prediction} changeCount={changeCount} humidityLimit={saved.humidityLimit} compact />}
        finalFocusRef={focusAfterDialogRef}
      />
      <Toast open={toast !== null} onDismiss={closeToast}>
        {toast}
      </Toast>
    </div>
  );
}
