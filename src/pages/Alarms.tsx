import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CircleCheck, Download, X } from 'lucide-react';
import type { CompartmentId } from '@/types';
import { AlarmFiltersBar } from '@/components/alarms/AlarmFiltersBar';
import { AlarmSummaryCards } from '@/components/alarms/AlarmSummaryCards';
import { AlarmCardList, AlarmTable, AlarmTableSkeleton } from '@/components/alarms/AlarmTable';
import { LocationCard, type MapView } from '@/components/alarms/LocationCard';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import {
  DEFAULT_FILTERS,
  TIME_RANGES,
  countBy,
  emptyMessage,
  filterAlarms,
  filtersFromParams,
  filtersToParams,
  inRange,
  summarise,
  toCsv,
  type AlarmFilters,
  type TimeRange,
} from '@/data/alarmFilters';
import { COMPARTMENTS, SITE, getCompartment } from '@/data/site';
import { useClimate, useGreenhouse } from '@/hooks/useGreenhouse';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const compartmentLabel = (id: CompartmentId) => {
  const c = getCompartment(id);
  return `C${c.number} · ${c.crop}`;
};

function downloadCsv(csv: string, filename: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function Alarms() {
  useDocumentTitle('Alarms');
  const { alarms, acknowledgeAlarm, selectCompartment } = useGreenhouse();
  const { connected, updatedAt: now } = useClimate();
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => filtersFromParams(params), [params]);
  const desktop = useMediaQuery('(min-width: 1280px)');
  const [mapView, setMapView] = useState<MapView>('3d');

  // Selected alarm: ?alarm=… (from the climate assistant) or the newest open one.
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const wanted = params.get('alarm');
    if (wanted && alarms.some((a) => a.id === wanted)) return wanted;
    const open = alarms.filter((a) => a.status !== 'resolved').sort((a, b) => b.startedAt - a.startedAt);
    return (open[0] ?? alarms[0])?.id ?? null;
  });
  const selected = alarms.find((a) => a.id === selectedId);

  // Bring a linked alarm into view once the table is there.
  const scrolledTo = useRef<string | null>(null);
  const linkedId = params.get('alarm');
  useEffect(() => {
    if (!connected || !linkedId || scrolledTo.current === linkedId) return;
    scrolledTo.current = linkedId;
    document.getElementById(`alarm-${linkedId}`)?.scrollIntoView({ block: 'center' });
  }, [connected, linkedId]);

  const setFilters = (next: AlarmFilters) => setParams(filtersToParams(next, params), { replace: true });

  const ranged = useMemo(() => inRange(alarms, filters.range, now), [alarms, filters.range, now]);
  const visible = useMemo(() => filterAlarms(ranged, filters), [ranged, filters]);
  const summary = useMemo(() => summarise(inRange(alarms, '7d', now)), [alarms, now]);
  const severityCounts = useMemo(() => countBy(ranged, (a) => a.severity), [ranged]);
  const loading = !connected;

  const exportCsv = () => {
    const csv = toCsv(visible, (id) => getCompartment(id).number, now);
    downloadCsv(csv, `greenhouse-alarms-${new Date(now).toISOString().slice(0, 10)}.csv`);
  };

  const clearFilters = () => setFilters({ ...DEFAULT_FILTERS, range: filters.range });
  const rangeText = TIME_RANGES[filters.range].short;
  const footer = loading ? 'Loading alarms…' : `Showing ${visible.length} of ${ranged.length} alarms · ${rangeText}`;
  const listProps = {
    alarms: visible,
    now,
    compartmentLabel,
    onAcknowledge: acknowledgeAlarm,
    selectedId,
    onSelect: setSelectedId,
  };

  const location = (
    <LocationCard
      alarm={selected}
      now={now}
      view={mapView}
      onViewChange={setMapView}
      compartmentLabel={compartmentLabel}
      onAcknowledge={acknowledgeAlarm}
      onOpenInTwin={(a) => selectCompartment(a.compartmentId)}
      wide={!desktop}
      className={desktop ? 'sticky top-[89px]' : undefined}
    />
  );

  return (
    <>
      <PageHeader
        eyebrow={`All compartments · ${SITE.location}`}
        title="Alarms"
        actions={
          <>
            <label htmlFor="alarm-range" className="sr-only">
              Time range
            </label>
            <Select
              id="alarm-range"
              value={filters.range}
              onChange={(e) => setFilters({ ...filters, range: e.target.value as TimeRange })}
              wrapperClassName="w-[160px]"
            >
              {(Object.keys(TIME_RANGES) as TimeRange[]).map((r) => (
                <option key={r} value={r}>
                  {TIME_RANGES[r].label}
                </option>
              ))}
            </Select>
            <Button variant="secondary" onClick={exportCsv} disabled={loading || visible.length === 0}>
              <Download size={16} aria-hidden="true" />
              Export CSV
            </Button>
          </>
        }
      />

      <AlarmSummaryCards summary={summary} />

      {!desktop && location}

      <div className="grid grid-cols-1 items-start gap-6 desktop:grid-cols-3">
        <Card aria-label="Alarm log" className="min-w-0 overflow-hidden desktop:col-span-2">
          <AlarmFiltersBar filters={filters} onChange={setFilters} severityCounts={severityCounts} compartments={COMPARTMENTS} />

          {loading ? (
            <div className="overflow-x-auto">
              <AlarmTableSkeleton />
            </div>
          ) : visible.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ok-bg text-ok">
                <CircleCheck size={28} aria-hidden="true" />
              </span>
              <h2 className="text-h3">No alarms match these filters</h2>
              <p className="m-0 max-w-[440px] text-text-3">
                {emptyMessage(filters, filters.compartment === 'all' ? null : getCompartment(filters.compartment).number)}
              </p>
              <Button variant="secondary" onClick={clearFilters}>
                <X size={16} aria-hidden="true" />
                Clear filters
              </Button>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto tablet:block">
                <AlarmTable {...listProps} />
              </div>
              <div className="tablet:hidden">
                <AlarmCardList {...listProps} />
              </div>
            </>
          )}

          <div className="border-t border-border px-4 py-3 tablet:px-5">
            <p className="m-0 text-meta text-text-3" aria-live="polite">
              {footer}
            </p>
          </div>
        </Card>

        {desktop && location}
      </div>
    </>
  );
}
