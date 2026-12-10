import { History, OctagonAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { SetpointDefinition } from '@/data/setpoints';
import { formatSetpointWithUnit, formatStep, setpointHelp, setpointLabel, setpointName } from '@/data/setpoints';
import { Badge } from '@/components/ui/Badge';
import { NumberStepper } from '@/components/ui/NumberStepper';
import { Slider } from '@/components/ui/Slider';
import { cn } from '@/lib/cn';

interface SetpointRowProps {
  def: SetpointDefinition;
  /** Text in the number field. */
  text: string;
  /** Current draft value (the saved value while the field is invalid). */
  value: number;
  saved: number;
  /** Live context, e.g. "Now 20.8 °C (day period)". */
  context: string;
  error?: string;
  onTextChange: (text: string) => void;
  onValueChange: (value: number) => void;
  onStep: (direction: 1 | -1) => void;
}

/**
 * One editable setpoint. Layout: stacked on phones; label + stepper with the slider below on
 * tablet; label | slider | stepper on desktop (design: 220 px · 1fr · 188 px).
 */
export function SetpointRow({ def, text, value, saved, context, error, onTextChange, onValueChange, onStep }: SetpointRowProps) {
  const inputId = `sp-${def.key}`;
  const helpId = `${inputId}-help`;
  const errorId = `${inputId}-error`;
  const changed = !error && Math.abs(value - saved) > 1e-9;
  const { t } = useTranslation('climate');
  const label = setpointLabel(def.key);
  const name = setpointName(def.key);
  const stepText = formatStep(def);

  return (
    <div
      className={cn(
        'grid items-center gap-x-6 gap-y-3 border-b border-border p-4 last:border-b-0 tablet:p-5',
        '[grid-template-areas:"info""input""slider"]',
        'tablet:grid-cols-[minmax(0,1fr)_240px] tablet:[grid-template-areas:"info_input""slider_slider"]',
        'desktop:grid-cols-[minmax(0,1fr)_168px]',
        changed && 'bg-info-bg',
      )}
    >
      <div className="min-w-0 [grid-area:info]">
        <label htmlFor={inputId} className="text-body font-semibold text-text">
          {label}
        </label>
        <p id={helpId} className="mt-0.5 text-caption text-text-3">
          {setpointHelp(def.key)}
        </p>
        <p className="mt-1.5 text-meta text-text-2">{context}</p>
      </div>

      <Slider
        className="min-w-0 [grid-area:slider]"
        value={value}
        min={def.min}
        max={def.max}
        step={def.step}
        onChange={onValueChange}
        label={t('setpoints.row.slider', { label })}
        valueText={formatSetpointWithUnit(def, value)}
        minLabel={formatSetpointWithUnit(def, def.min)}
        maxLabel={formatSetpointWithUnit(def, def.max)}
      />

      <div className="flex min-w-0 flex-col gap-2 [grid-area:input]">
        <NumberStepper
          id={inputId}
          value={text}
          onValueChange={onTextChange}
          onDecrement={() => onStep(-1)}
          onIncrement={() => onStep(1)}
          decrementLabel={t('setpoints.row.decrease', { name, step: stepText })}
          incrementLabel={t('setpoints.row.increase', { name, step: stepText })}
          unit={def.unit}
          min={def.min}
          max={def.max}
          step={def.step}
          invalid={Boolean(error)}
          aria-describedby={error ? `${errorId} ${helpId}` : helpId}
        />
        {error ? (
          <p id={errorId} className="flex items-start gap-1.5 text-caption font-medium text-alarm">
            <OctagonAlert size={14} aria-hidden="true" className="mt-px flex-none" />
            {error}
          </p>
        ) : changed ? (
          <Badge tone="info" icon={<History size={14} aria-hidden="true" />} className="self-start">
            {t('setpoints.row.was', { value: formatSetpointWithUnit(def, saved) })}
          </Badge>
        ) : (
          <span className="text-meta leading-6 text-text-3">{t('setpoints.row.saved')}</span>
        )}
      </div>
    </div>
  );
}
