import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, X } from 'lucide-react';
import type { AlarmSeverity, CompartmentId } from '@/types';
import { SEVERITIES, hasActiveFilters, type AlarmFilters } from '@/data/alarmFilters';
import { Count } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { StatusIcon } from '@/components/ui/StatusIcon';
import { severityTone } from '@/components/ui/tone';
import { compartmentLabel, severityWord } from '@/i18n/labels';
import { ALARM_STATUSES, statusLabel } from './alarm-text';

interface AlarmFiltersBarProps {
  filters: AlarmFilters;
  onChange: (next: AlarmFilters) => void;
  /** Alarms per severity within the time range, shown on the chips. */
  severityCounts: Partial<Record<AlarmSeverity, number>>;
  compartments: ReadonlyArray<{ id: CompartmentId; number: number; crop: string }>;
}

/** Search, severity chips, compartment and status selects, and Clear filters. */
export function AlarmFiltersBar({ filters, onChange, severityCounts, compartments }: AlarmFiltersBarProps) {
  const { t } = useTranslation('alarms');
  const searchRef = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<AlarmFilters>) => onChange({ ...filters, ...patch });

  const toggleSeverity = (s: AlarmSeverity) => {
    const on = filters.severities.includes(s);
    set({ severities: on ? filters.severities.filter((x) => x !== s) : SEVERITIES.filter((x) => x === s || filters.severities.includes(x)) });
  };

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-4 tablet:px-5">
      <label htmlFor="alarm-search" className="sr-only">
        {t('filters.searchLabel')}
      </label>
      <Input
        ref={searchRef}
        id="alarm-search"
        type="search"
        placeholder={t('filters.searchPlaceholder')}
        value={filters.query}
        onChange={(e) => set({ query: e.target.value })}
        leading={<Search size={16} aria-hidden="true" />}
        wrapperClassName="w-full tablet:w-[300px] desktop:w-[260px]"
      />

      <div role="group" aria-label={t('filters.severity')} className="flex flex-wrap gap-2">
        {SEVERITIES.map((s) => {
          const tone = severityTone(s);
          return (
            <Chip key={s} pressed={filters.severities.includes(s)} onClick={() => toggleSeverity(s)}>
              <StatusIcon tone={tone} size={16} color="inherit" />
              {severityWord(s)}
              <Count>
                {severityCounts[s] ?? 0}
                <span className="sr-only">{t('filters.countSuffix')}</span>
              </Count>
            </Chip>
          );
        })}
      </div>

      <label htmlFor="alarm-compartment" className="sr-only">
        {t('filters.compartment')}
      </label>
      <Select
        id="alarm-compartment"
        value={filters.compartment}
        onChange={(e) => set({ compartment: e.target.value as AlarmFilters['compartment'] })}
        wrapperClassName="w-[calc(50%-6px)] sm:w-[170px]"
      >
        <option value="all">{t('filters.allCompartments')}</option>
        {compartments.map((c) => (
          <option key={c.id} value={c.id}>
            {compartmentLabel(c)}
          </option>
        ))}
      </Select>

      <label htmlFor="alarm-status" className="sr-only">
        {t('filters.status')}
      </label>
      <Select
        id="alarm-status"
        value={filters.status}
        onChange={(e) => set({ status: e.target.value as AlarmFilters['status'] })}
        wrapperClassName="w-[calc(50%-6px)] sm:w-[160px]"
      >
        <option value="all">{t('filters.allStatuses')}</option>
        {ALARM_STATUSES.map((s) => (
          <option key={s} value={s}>
            {statusLabel(s)}
          </option>
        ))}
      </Select>

      {hasActiveFilters(filters) && (
        <Button variant="ghost" onClick={() => {
            onChange({ ...filters, query: '', severities: SEVERITIES, compartment: 'all', status: 'all' });
            // The button disappears once nothing is filtered; keep focus in the filter bar.
            searchRef.current?.focus();
          }}>
          <X size={16} aria-hidden="true" />
          {t('filters.clear')}
        </Button>
      )}
    </div>
  );
}
