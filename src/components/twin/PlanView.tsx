import { useTranslation } from 'react-i18next';
import { Cloud, Flame } from 'lucide-react';
import type { CompartmentId, Status } from '@/types';
import type { CompartmentSummary, TwinMarker } from '@/hooks/useSiteTwin';
import { SITE_EQUIPMENT, TWIN_PLACEMENT, equipmentLabel } from '@/data/twin';
import { cropName, statusWord } from '@/i18n/labels';
import { StatusIcon } from '@/components/ui/StatusIcon';
import { TONE_TEXT, statusTone } from '@/components/ui/tone';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';

const TILE_STATUS: Record<Status, string> = {
  normal: 'border-ok-border bg-surface',
  warning: 'border-warn-solid bg-surface',
  alarm: 'border-alarm-solid [background:linear-gradient(0deg,var(--alarm-bg),var(--alarm-bg)),var(--surface)]',
};

const PIN: Record<string, string> = { alarm: 'twin-pin-alarm', warning: 'twin-pin-warn', info: 'twin-pin-ack' };

interface PlanViewProps {
  summaries: CompartmentSummary[];
  markers: TwinMarker[];
  selectedId: CompartmentId;
  onSelect: (id: CompartmentId) => void;
}

/**
 * 2D plan: the same site as the 3D twin, as tiles in their real positions (two rows either side
 * of the central corridor). Same selection and alarm pins. Default on tablets and phones.
 */
export function PlanView({ summaries, markers, selectedId, onSelect }: PlanViewProps) {
  const { t } = useTranslation('twin');
  return (
    <div
      role="group"
      aria-label={t('plan.label')}
      className={cn(
        'flex flex-col gap-4',
        'sm:grid sm:grid-cols-2 sm:grid-rows-[auto_auto_auto] sm:gap-x-5 sm:gap-y-0',
      )}
    >
      {summaries.map((s) => {
        const c = s.compartment;
        const sel = c.id === selectedId;
        const tone = statusTone(s.status);
        const { row, col } = TWIN_PLACEMENT[c.id].plan;
        const pins = markers.flatMap((m) => (m.compartmentId === c.id && m.alarm.location ? [{ id: m.alarm.id, severity: m.alarm.severity, at: m.alarm.location.plan }] : []));
        return (
          <button
            key={c.id}
            type="button"
            aria-pressed={sel}
            aria-label={s.aria}
            onClick={() => onSelect(c.id)}
            style={{ gridRow: row, gridColumn: col }}
            className={cn(
              'relative flex min-w-0 cursor-pointer flex-col gap-3 rounded-lg border-2 px-5 py-4 text-left text-text transition-shadow hover:shadow-md',
              'focus-visible:shadow-[0_0_0_3px_var(--surface),0_0_0_6px_var(--focus)] focus-visible:outline-none',
              TILE_STATUS[s.status],
              sel && 'shadow-[0_0_0_3px_var(--sc-select)]',
            )}
          >
            <span className="flex w-full items-center gap-2">
              <StatusIcon tone={tone} size={16} />
              <strong className="min-w-0 truncate">
                C{c.number} · {cropName(c.crop)}
              </strong>
              <span className={cn('ml-auto text-caption font-semibold', TONE_TEXT[tone])}>{statusWord(s.status)}</span>
            </span>
            <span className="flex w-full items-baseline gap-1.5">
              <span className="text-[28px] font-semibold leading-8 tabular">{formatNumber(s.reading.temperature, 1)}</span>
              <span className="text-text-3">°C</span>
              <span className="ml-auto text-caption text-text-3 tabular">{t('plan.target', { value: formatNumber(s.target, 1) })}</span>
            </span>
            <span className="flex flex-wrap gap-x-4 gap-y-1 text-caption text-text-2 tabular">
              <span>
                {t('plan.rh')} <b>{formatNumber(s.reading.humidity)} %</b>
              </span>
              <span>
                {t('plan.co2')} <b>{formatNumber(s.reading.co2)}</b>
              </span>
              <span>
                {t('plan.vents')} <b>{s.vents} %</b>
              </span>
              <span>
                {t('plan.screen')} <b>{s.screenShort}</b>
              </span>
            </span>
            <span className="twin-mini-floor w-full">
              {pins.map((pin) => (
                <span key={pin.id} className={cn('twin-pin', PIN[pin.severity])} style={{ left: `${pin.at[0]}%`, top: `${pin.at[1]}%` }} />
              ))}
            </span>
          </button>
        );
      })}

      {/* Central corridor between the two rows, with the shared equipment that feeds it. */}
      <div className="hidden flex-wrap items-center gap-x-4 gap-y-2 py-4 text-caption text-text-3 sm:flex" style={{ gridRow: 2, gridColumn: '1 / 3' }}>
        <span className="h-px min-w-6 flex-1 bg-border-strong" aria-hidden="true" />
        {t('plan.corridor')}
        <span className="h-px min-w-6 flex-1 bg-border-strong" aria-hidden="true" />
        {[
          { ...SITE_EQUIPMENT.heatBuffer, icon: <Flame size={16} aria-hidden="true" />, color: 'var(--sc-pipe)' },
          { ...SITE_EQUIPMENT.co2Tank, icon: <Cloud size={16} aria-hidden="true" />, color: 'var(--sc-co2)' },
        ].map((e) => (
          <span key={e.key} className="twin-glass inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 text-text-2">
            <span className="flex" style={{ color: e.color }}>
              {e.icon}
            </span>
            {equipmentLabel(e.key)} · <b className="tabular">{e.value}</b>
          </span>
        ))}
      </div>
    </div>
  );
}
