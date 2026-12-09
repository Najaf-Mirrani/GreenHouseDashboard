import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CircleCheck, Download, RefreshCw, X } from 'lucide-react';
import type { CompartmentId } from '@/types';
import { AlarmFiltersBar } from '@/components/alarms/AlarmFiltersBar';
import { AlarmSummaryCards } from '@/components/alarms/AlarmSummaryCards';
import { AlarmCardList, AlarmTable, AlarmTableSkeleton } from '@/components/alarms/AlarmTable';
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

const REFRESH_MS = 1200;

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
  const { alarms, acknowledgeAlarm } = useGreenhouse();
  const { connected, updatedAt: now } = useClimate();
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => filtersFromParams(params), [params]);
  const highlightId = params.get('highlight');

  const [refreshing, setRefreshing] = useState(false);
  const refreshTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(refreshTimer.current), []);

  // A highlighted alarm (from Overview → Details) opens with its details showing.
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set(highlightId ? [highlightId] : []));
  const toggleDetails = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const setFilters = (next: AlarmFilters) => setParams(filtersToParams(next, params), { replace: true });

  const ranged = useMemo(() => inRange(alarms, filters.range, now), [alarms, filters.range, now]);
  const visible = useMemo(() => filterAlarms(ranged, filters), [ranged, filters]);
  const summary = useMemo(() => summarise(inRange(alarms, '7d', now)), [alarms, now]);
  const severityCounts = useMemo(() => countBy(ranged, (a) => a.severity), [ranged]);
  const loading = !connected || refreshing;

  // Bring the highlighted row into view once the table is there.
  const scrolledTo = useRef<string | null>(null);
  useEffect(() => {
    if (loading || !highlightId || scrolledTo.current === highlightId) return;
    scrolledTo.current = highlightId;
    document.getElementById(`alarm-${highlightId}`)?.scrollIntoView({ block: 'center' });
  }, [loading, highlightId]);

  const refresh = () => {
    setRefreshing(true);
    window.clearTimeout(refreshTimer.current);
    refreshTimer.current = window.setTimeout(() => setRefreshing(false), REFRESH_MS);
  };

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
    expanded,
    onToggleDetails: toggleDetails,
    highlightId,
  };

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
            <Button variant="secondary" onClick={refresh} aria-busy={refreshing || undefined}>
              <RefreshCw size={16} aria-hidden="true" className={refreshing ? 'motion-safe:animate-spin' : undefined} />
              Refresh
            </Button>
            <Button variant="secondary" onClick={exportCsv} disabled={loading || visible.length === 0}>
              <Download size={16} aria-hidden="true" />
              Export CSV
            </Button>
          </>
        }
      />

      <AlarmSummaryCards summary={summary} />

      <Card aria-label="Alarm log" className="overflow-hidden">
        <AlarmFiltersBar filters={filters} onChange={setFilters} severityCounts={severityCounts} compartments={COMPARTMENTS} />

        {loading ? (
          <div className="overflow-x-auto">
            <AlarmTableSkeleton />
          </div>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-[72px] text-center">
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

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 tablet:px-5">
          <p className="m-0 text-meta text-text-3" aria-live="polite">
            {footer}
          </p>
          <nav aria-label="Pagination" className="flex gap-2">
            <Button variant="secondary" size="sm" disabled>
              Previous
            </Button>
            <Button variant="secondary" size="sm" disabled>
              Next
            </Button>
          </nav>
        </div>
      </Card>
    </>
  );
}
