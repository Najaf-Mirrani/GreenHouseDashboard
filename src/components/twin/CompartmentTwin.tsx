import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, TrendingUp } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';
import type { Alarm, Compartment, Reading, Status } from '@/types';
import { Card } from '@/components/ui/Card';
import { WEATHER } from '@/data/site';
import { SENSOR_BOXES, arrowText, type Prediction } from '@/data/twin';
import { formatClock, formatNumber, formatTime } from '@/lib/format';
import { markerText } from '@/hooks/useSiteTwin';
import { cn } from '@/lib/cn';
import { alarmText, compartmentName, cropName, lookup, severityWord } from '@/i18n/labels';
import { AlarmMarker } from './AlarmMarker';
import { markerKind } from './marker-kind';
import { SceneSvg, type SceneBindings } from './SceneSvg';
import { COMPARTMENT } from './scenes/compartment';
import { screenBindings, ventBindings } from './compartment-geometry';

export type TwinMode = 'live' | 'preview';

interface CompartmentTwinProps {
  compartment: Compartment;
  status: Status;
  reading: Reading;
  /** Unresolved alarms in this compartment. */
  alarms: Alarm[];
  prediction: Prediction;
  /** Saved humidity limit, for "Back under the limit". */
  humidityLimit: number;
  changeCount: number;
  mode: TwinMode;
  onModeChange: (mode: TwinMode) => void;
  night: boolean;
}

const STATUS_KEY: Record<Status, string> = { normal: 'ok', warning: 'warn', alarm: 'alarm' };

const TOMATO = { leaf: 'lf', fruit: 's-fruit' };
const CROP_CLASSES: Record<string, { leaf: string; fruit: string } | undefined> = {
  Tomato: { leaf: 'lf', fruit: 's-fruit' },
  Cucumber: { leaf: 'lc', fruit: 's-fruit-c' },
  Chrysant: { leaf: 'bd', fruit: 's-flw-0' },
};

/** Hotspot and marker positions, % of the scene box (from the design). */
const HOT = {
  boxA: [40.01, 52.72],
  boxB: [55.27, 67.98],
  vents: [69.72, 35.97],
  screen: [37.4, 31.03],
  pipe: [64.36, 89.17],
  co2: [22.32, 67.41],
  marker: [40.01, 22.35],
  pipeMarker: [64.36, 76],
} as const;

/** "SW 18 km/h" → "ZW 18 km/h": only the compass direction is translated (keys in the shell namespace). */
function windText(wind: string) {
  const [direction = '', ...rest] = wind.split(' ');
  return [lookup(`shell:compass.${direction}`, direction), ...rest].join(' ');
}

const SENSOR_METRICS: ReadonlySet<string> = new Set(['temperature', 'humidity', 'co2']);

function Hot({ at, code, children, tone }: { at: readonly [number, number]; code: string; children: string; tone?: 'alarm' | 'warn' | 'pending' }) {
  return (
    <span className={cn('twin-hot', tone && `is-${tone}`)} style={{ left: `${at[0]}%`, top: `${at[1]}%` }}>
      <i>{code}</i>
      {children}
    </span>
  );
}

function Pred({ label, value, sub, compact }: { label: string; value: string; sub?: string; compact?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-[10px] border border-border bg-surface-2 px-3 py-2.5">
      <dt className="text-caption text-text-3">{label}</dt>
      <dd className={cn('m-0 font-bold tabular', compact ? 'text-body leading-5' : 'text-body-lg leading-[22px]')}>{value}</dd>
      {sub && <dd className="m-0 text-caption text-text-3">{sub}</dd>}
    </div>
  );
}

/** The four predicted-effect cells, shared with the confirm dialog. */
export function PredictionCells({ prediction, changeCount, humidityLimit, compact }: { prediction: Prediction; changeCount: number; humidityLimit: number; compact?: boolean }) {
  const { t } = useTranslation('climate');
  const p = prediction;
  const any = changeCount > 0;
  const rh = any ? `${p.humidity.from} % → ≈ ${p.humidity.to} %` : `${p.humidity.from} %`;
  return (
    <dl className={cn('m-0 grid grid-cols-2', compact ? 'gap-2' : 'gap-3 tablet:grid-cols-4')}>
      <Pred
        compact={compact}
        label={compact ? t('prediction.vents') : t('prediction.ventsLee')}
        value={arrowText(p.vents, '%')}
        sub={compact ? undefined : p.vents.to >= 25 ? t('prediction.ventsPause') : t('prediction.leeward')}
      />
      <Pred compact={compact} label={t('prediction.pipe')} value={arrowText(p.pipe, '°C')} sub={compact ? undefined : t('prediction.pipeSub')} />
      <Pred
        compact={compact}
        label={compact ? t('prediction.humidityCompact') : t('prediction.humidity')}
        value={rh}
        sub={
          compact
            ? undefined
            : any
              ? p.humidity.to <= humidityLimit
                ? t('prediction.backUnder')
                : t('prediction.stillAbove')
              : t('prediction.limit', { value: humidityLimit })
        }
      />
      <Pred compact={compact} label={t('prediction.gas')} value={any ? p.gas.text : '±0 %'} sub={compact ? undefined : t('prediction.gasSub')} />
    </dl>
  );
}

/** Zoomed digital twin of one compartment: live state, or the predicted state with the pending setpoints. */
export function CompartmentTwin({
  compartment,
  status,
  reading,
  alarms,
  prediction,
  humidityLimit,
  changeCount,
  mode,
  onModeChange,
  night,
}: CompartmentTwinProps) {
  const { t } = useTranslation('climate');
  const navigate = useNavigate();
  const preview = mode === 'preview' && changeCount > 0;
  const p = prediction;
  const vents = preview ? p.vents.to : p.vents.from;
  const screen = preview ? p.screen.to : p.screen.from;
  const pipe = preview ? p.pipe.to : p.pipe.from;

  // The marker follows the most severe open alarm that has a place in the twin.
  const alarm = useMemo(
    () =>
      [...alarms]
        .filter((a) => a.location?.twin)
        .sort((a, b) => (a.severity === b.severity ? (a.status === 'active' ? -1 : 1) : a.severity === 'alarm' ? -1 : 1))[0],
    [alarms],
  );
  const atSensor = alarm?.metric ? SENSOR_METRICS.has(alarm.metric) : false;
  const kind = alarm ? markerKind(alarm.severity, alarm.status === 'active') : null;

  const crop = CROP_CLASSES[compartment.crop] ?? TOMATO;
  const bindings: SceneBindings = useMemo(
    () => ({
      aura: `s-aura-${STATUS_KEY[status]}`,
      fg: `s-fg-${STATUS_KEY[status]}`,
      leafT: `s-${crop.leaf}-t`,
      leafF: `s-${crop.leaf}-f`,
      leafS: `s-${crop.leaf}-s`,
      fruit: crop.fruit,
      marker: !alarm || !atSensor ? 's-hidden' : kind === 'ack' ? 's-mk-ack' : kind === 'warning' ? 's-mk-w' : '',
      pipe: preview && p.pipe.to > p.pipe.from ? 'is-warm' : '',
      ...ventBindings(vents),
      ...screenBindings(screen),
    }),
    [status, crop, alarm, atSensor, kind, preview, p.pipe.to, p.pipe.from, vents, screen],
  );

  const [boxA, boxB] = SENSOR_BOXES[compartment.id];
  const sensorAlarm = alarm && atSensor && alarm.location?.twin?.device.endsWith(boxA) ? (alarm.severity === 'alarm' ? 'alarm' : 'warn') : undefined;
  const pending = (v: { changed: boolean }) => (preview && v.changed ? 'pending' : undefined);
  const pipeAlarm = alarm && !atSensor;
  const text = alarm ? alarmText(alarm) : null;
  const where = (text?.device ?? '').toLowerCase();
  const severity = alarm ? severityWord(alarm.severity === 'alarm' ? 'alarm' : 'warning') : '';
  const name = compartmentName(compartment);

  const sceneValues = { compartment: name, crop: cropName(compartment.crop).toLowerCase(), screen, vents, pipe };
  const sceneLabel = alarm ? t('twin.sceneAlarm', { ...sceneValues, severity, where }) : t('twin.scene', sceneValues);

  return (
    <Card aria-labelledby="twin-card-title" className="min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0 flex-[1_1_220px]">
          <h2 id="twin-card-title" className="text-h3">
            {t('twin.title', { compartment: name })}
          </h2>
          <p className="text-caption text-text-3">
            {preview ? (
              t('twin.previewSubtitle')
            ) : (
              <Trans
                t={t}
                i18nKey="twin.liveSubtitle"
                values={{ time: formatTime(reading.time) }}
                components={{ time: <span className="tabular" /> }}
              />
            )}
          </p>
        </div>
        <div role="group" aria-label={t('twin.stateGroup')} className="inline-flex rounded-md border border-border bg-surface-2 p-[3px]">
          {(['live', 'preview'] as const).map((m) => {
            const on = m === 'preview' ? preview : !preview;
            return (
              <button
                key={m}
                type="button"
                aria-pressed={on}
                disabled={m === 'preview' && changeCount === 0}
                onClick={() => onModeChange(m)}
                className={cn(
                  'inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-sm border-0 px-3 text-meta font-semibold transition-colors focus-ring-tight disabled:cursor-not-allowed disabled:opacity-50 desktop:h-8',
                  on ? 'bg-surface text-text shadow-sm' : 'bg-transparent text-text-2 hover:text-text',
                )}
              >
                {m === 'preview' && <TrendingUp size={16} aria-hidden="true" />}
                {m === 'live' ? t('twin.live') : t('twin.preview')}
              </button>
            );
          })}
        </div>
      </div>

      <div className="twin-sky relative min-w-0">
        <div className="relative">
          <SceneSvg scene={COMPARTMENT} bindings={bindings} className="block h-auto w-full" />
          <div role="img" aria-label={sceneLabel} className="absolute inset-0" />
          <Hot at={HOT.boxA} code={boxA} tone={sensorAlarm}>{`${formatNumber(reading.temperature, 1)} °C · ${formatNumber(reading.humidity)} %`}</Hot>
          <Hot at={HOT.boxB} code={boxB}>{`${formatNumber(reading.temperature + 0.1, 1)} °C · ${formatNumber(reading.humidity - 1)} %`}</Hot>
          <Hot at={HOT.vents} code="V" tone={pending(p.vents)}>{t('twin.vents', { value: preview ? arrowText(p.vents, '%') : `${p.vents.from} %` })}</Hot>
          <Hot at={HOT.screen} code="S" tone={pending(p.screen)}>{t('twin.screen', { value: preview ? arrowText(p.screen, '%') : `${p.screen.from} %` })}</Hot>
          <Hot at={HOT.pipe} code="H" tone={pending(p.pipe) ?? (pipeAlarm ? (alarm?.severity === 'alarm' ? 'alarm' : 'warn') : undefined)}>
            {t('twin.pipe', { value: preview ? arrowText(p.pipe, '°C') : `${p.pipe.from} °C` })}
          </Hot>
          <Hot at={HOT.co2} code="C">{t('twin.co2', { value: formatNumber(reading.co2) })}</Hot>
          {alarm && kind && (
            <AlarmMarker
              kind={kind}
              x={atSensor ? HOT.marker[0] : HOT.pipeMarker[0]}
              y={atSensor ? HOT.marker[1] : HOT.pipeMarker[1]}
              {...markerText(alarm, reading, reading.time)}
              label={t('twin.marker', { severity, title: text?.title.toLowerCase() ?? '', reading: text?.reading ?? '', where })}
              onClick={() => navigate(`/alarms?alarm=${alarm.id}`)}
            />
          )}
        </div>
        <div className="twin-glass absolute left-4 top-4 z-[3] px-2.5 py-1.5">
          <span className="flex items-center gap-1.5 text-caption font-semibold">
            {night ? <Moon size={14} aria-hidden="true" /> : <Sun size={14} aria-hidden="true" />}
            {night ? t('night', { ns: 'common' }) : t('day', { ns: 'common' })} · <span className="tabular">{formatClock(reading.time)}</span>
            <span className="hidden sm:inline">{t('twin.wind', { wind: windText(WEATHER.wind) })}</span>
          </span>
        </div>
      </div>

      <div className="border-t border-border px-5 py-4">
        <h3 className="sr-only">{preview ? t('twin.predictedHeading') : t('twin.currentHeading')}</h3>
        <PredictionCells prediction={prediction} changeCount={changeCount} humidityLimit={humidityLimit} />
      </div>
    </Card>
  );
}
