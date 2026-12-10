import { useTranslation } from 'react-i18next';
import type { CompartmentId } from '@/types';
import type { CompartmentSummary } from '@/hooks/useSiteTwin';
import { cropName, statusWord } from '@/i18n/labels';
import { StatusIcon } from '@/components/ui/StatusIcon';
import { statusTone } from '@/components/ui/tone';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';

interface CompartmentListProps {
  summaries: CompartmentSummary[];
  selectedId: CompartmentId;
  onSelect: (id: CompartmentId) => void;
  /** Hovering a row highlights the house in the twin too. */
  onHover?: (id: CompartmentId | null) => void;
}

/** Rows next to the twin: status, crop, what needs attention, temperature and humidity. */
export function CompartmentList({ summaries, selectedId, onSelect, onHover }: CompartmentListProps) {
  const { t } = useTranslation('twin');
  return (
    <div role="group" aria-label={t('site.selectCompartment')} className="flex flex-col gap-1">
      {summaries.map((s) => {
        const c = s.compartment;
        const sel = c.id === selectedId;
        return (
          <button
            key={c.id}
            type="button"
            aria-pressed={sel}
            aria-label={s.aria}
            onClick={() => onSelect(c.id)}
            onMouseEnter={() => onHover?.(c.id)}
            onMouseLeave={() => onHover?.(null)}
            className={cn(
              'grid w-full cursor-pointer grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 rounded-toast border px-3 py-2.5 text-left text-text focus-ring',
              '[transition:background-color_var(--motion-fast),border-color_var(--motion-fast)]',
              sel ? 'border-brand-text bg-brand-weak' : 'border-transparent bg-transparent hover:bg-surface-2',
            )}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface-2">
              <StatusIcon tone={statusTone(s.status)} size={18} />
            </span>
            <span className="min-w-0">
              <span className="block font-semibold">
                C{c.number} · {cropName(c.crop)} <span className="whitespace-nowrap font-medium text-text-3">· {statusWord(s.status)}</span>
              </span>
              <span className="block truncate text-caption text-text-3">{s.attention}</span>
            </span>
            <span className="text-right tabular">
              <span className="block font-semibold">{formatNumber(s.reading.temperature, 1)} °C</span>
              <span className="block text-caption text-text-3">{formatNumber(s.reading.humidity)} {t('units.rh')}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
