import { useTranslation } from 'react-i18next';
import type { CompartmentSummary } from '@/hooks/useSiteTwin';
import type { TipPlacement } from '@/data/twin';
import { TWIN_PLACEMENT } from '@/data/twin';
import { Badge } from '@/components/ui/Badge';
import { statusTone } from '@/components/ui/tone';
import { compartmentName, cropName, metricLabel, statusWord } from '@/i18n/labels';
import { formatNumber } from '@/lib/format';

const TRANSFORM: Record<TipPlacement, string> = {
  'c-dn': 'translate(-50%, 24px)',
  'l-dn': 'translate(-36px, 24px)',
  'r-dn': 'translate(calc(-100% + 36px), 24px)',
  'c-up': 'translate(-50%, calc(-100% - 24px))',
  'l-up': 'translate(-36px, calc(-100% - 24px))',
  'r-up': 'translate(calc(-100% + 36px), calc(-100% - 24px))',
};

/**
 * Compartment tooltip in the 3D twin. Opens on hover and on keyboard focus, anchored to the
 * compartment's floating label, and is announced as a status update.
 */
export function TwinTooltip({ summary, placement }: { summary: CompartmentSummary; placement: TipPlacement }) {
  const { t } = useTranslation('twin');
  const { compartment: c, reading: r } = summary;
  const [x, y] = TWIN_PLACEMENT[c.id].label;
  const tone = statusTone(summary.status);
  const cells = [
    [metricLabel('temperature'), `${formatNumber(r.temperature, 1)} °C`],
    [metricLabel('humidity'), `${formatNumber(r.humidity)} ${t('units.rh')}`],
    [metricLabel('co2'), `${formatNumber(r.co2)} ppm`],
    [metricLabel('light'), t('tooltip.light', { value: formatNumber(r.light) })],
  ];
  return (
    <div role="status" className="pointer-events-none absolute z-[6] w-64" style={{ left: `${x}%`, top: `${y}%`, transform: TRANSFORM[placement] }}>
      <div className="twin-tip-in rounded-lg border border-border bg-surface px-3.5 py-3 shadow-lg">
        <div className="flex items-center gap-2">
          <strong>{compartmentName(c)}</strong>
          <span className="text-caption text-text-3">
            {cropName(c.crop)} · {c.variety}
          </span>
        </div>
        <div className="mt-1.5">
          <Badge tone={tone}>{statusWord(summary.status)}</Badge>
        </div>
        <dl className="m-0 mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2">
          {cells.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse">
              <dd className="m-0 text-body-lg font-semibold tabular">{value}</dd>
              <dt className="text-[11px] leading-[14px] text-text-3">{label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-2.5 border-t border-border pt-2 text-caption text-text-2">
          {summary.ventText} · {summary.screenText}
        </p>
        <p className="mt-1 text-caption text-text-3">{summary.attention}</p>
        <p className="mt-1.5 flex items-center gap-1.5 text-caption text-text-3">
          <kbd className="inline-flex h-5 items-center rounded-xs border border-border-strong bg-surface-2 px-1.5 font-sans text-[11px] font-semibold text-text-3">
            Enter
          </kbd>
          {t('tooltip.select')}
        </p>
      </div>
    </div>
  );
}
