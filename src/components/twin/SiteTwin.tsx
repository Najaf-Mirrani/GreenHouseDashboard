import { useMemo, useState, type CSSProperties } from 'react';
import { Box, Grid2x2, LocateFixed, Moon, Sun, ZoomIn, ZoomOut } from 'lucide-react';
import type { CompartmentId, Status } from '@/types';
import type { CompartmentSummary, TwinMarker } from '@/hooks/useSiteTwin';
import type { TwinView } from '@/hooks/useTwinView';
import { HIT_CLIP, HIT_SIZE, SITE_EQUIPMENT, STATUS_WORD, TWIN_PLACEMENT, type AssistantSuggestion, type TipPlacement } from '@/data/twin';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { segItem, segSizes, segTrack } from '@/components/ui/segmented-styles';
import { StatusIcon } from '@/components/ui/StatusIcon';
import { TONE_TEXT, statusTone } from '@/components/ui/tone';
import { formatClock } from '@/lib/format';
import { cn } from '@/lib/cn';
import { AlarmMarker } from './AlarmMarker';
import { markerKind } from './marker-kind';
import { ClimateAssistantCard } from './ClimateAssistantCard';
import { CompartmentList } from './CompartmentList';
import { PlanView } from './PlanView';
import { SceneSvg, type SceneBindings } from './SceneSvg';
import { TwinTooltip } from './TwinTooltip';
import { SITE_DAY } from './scenes/siteDay';
import { SITE_NIGHT } from './scenes/siteNight';

type Layer = 'plants' | 'screens' | 'heat' | 'co2' | 'sensors';

const LAYERS: ReadonlyArray<{ key: Layer; label: string; swatch: string }> = [
  { key: 'plants', label: 'Plants', swatch: 'var(--sc-leaf-f)' },
  { key: 'screens', label: 'Screens', swatch: 'var(--sc-screen)' },
  { key: 'heat', label: 'Heating', swatch: 'var(--sc-pipe)' },
  { key: 'co2', label: 'CO₂', swatch: 'var(--sc-co2)' },
  { key: 'sensors', label: 'Sensors', swatch: 'var(--sc-sensor)' },
];

const GLOW: Record<Status, string> = { normal: 'ok', warning: 'warn', alarm: 'alarm' };

const ZOOM = { min: 0.8, max: 1.6, step: 0.2 };

interface SiteTwinProps {
  summaries: CompartmentSummary[];
  markers: TwinMarker[];
  selectedId: CompartmentId;
  onSelect: (id: CompartmentId) => void;
  suggestion: AssistantSuggestion;
  view: TwinView;
  onViewChange: (view: TwinView) => void;
  /** Site clock, for the day/night badge and scene. */
  time: number;
  night: boolean;
}

/**
 * Digital twin of the site: an isometric 3D scene (or a 2D plan) where every compartment shows
 * its status glow and label, open alarms are pinned to the exact device, and clicking a house or
 * a row selects it. Desktop adds the compartment list and the climate assistant on the right;
 * smaller screens put a compartment switcher in the card header instead.
 */
export function SiteTwin({ summaries, markers, selectedId, onSelect, suggestion, view, onViewChange, time, night }: SiteTwinProps) {
  const [hover, setHover] = useState<CompartmentId | null>(null);
  const [focus, setFocus] = useState<CompartmentId | null>(null);
  const [zoom, setZoom] = useState(1);
  const [layers, setLayers] = useState<Record<Layer, boolean>>({ plants: true, screens: true, heat: true, co2: true, sensors: true });

  const selected = summaries.find((s) => s.compartment.id === selectedId) ?? summaries[0];
  const tipId = view === '3d' ? (hover ?? focus) : null;
  const tip = tipId ? summaries.find((s) => s.compartment.id === tipId) : undefined;

  const bindings = useMemo(() => {
    const b: SceneBindings = {};
    for (const s of summaries) {
      const id = s.compartment.id;
      const sel = id === selectedId;
      const ring = cn('s-ring', focus === id ? 'is-focus' : sel ? 'is-sel' : hover === id && 'is-hover');
      b[`${id}.aura`] = `s-aura-${GLOW[s.status]}`;
      b[`${id}.auraCls`] = sel ? 'is-sel' : '';
      b[`${id}.fg`] = `s-fg-${GLOW[s.status]}`;
      b[`${id}.ring`] = ring;
      b[`${id}.ringTop`] = ring;
      b[`${id}.stem`] = markers.some((m) => m.compartmentId === id) ? '' : 's-hidden';
    }
    return b;
  }, [summaries, selectedId, hover, focus, markers]);

  const sceneClass = cn(
    'block h-auto w-full overflow-visible',
    LAYERS.filter((l) => !layers[l.key])
      .map((l) => `hide-${l.key}`)
      .join(' '),
  );

  const pick = (id: CompartmentId) => onSelect(id);
  const clock = formatClock(time);

  const scene3d = (
    // The drift animation makes this layer its own stacking context, so it is lifted above the
    // controls and legend (z-4) while a tooltip is open; otherwise the tooltip would sit under them.
    <div className={cn('twin-drift absolute inset-0 flex items-center justify-center', tip && 'z-[5]')}>
      <div className="twin-cam relative w-full" style={{ transform: `scale(${zoom})` }}>
        <SceneSvg scene={night ? SITE_NIGHT : SITE_DAY} bindings={bindings} className={sceneClass} />

        {Object.values(SITE_EQUIPMENT).map((e) => (
          <span
            key={e.label}
            className="pointer-events-none absolute -mt-1.5 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-sm border border-border bg-[var(--glass-bg)] px-2 py-0.5 text-[11px] font-semibold leading-4 text-text-2"
            style={{ left: `${e.at[0]}%`, top: `${e.at[1]}%` }}
          >
            {e.label} · {e.value}
          </span>
        ))}

        {summaries.map((s) => {
          const id = s.compartment.id;
          const p = TWIN_PLACEMENT[id];
          return (
            <button
              key={id}
              type="button"
              className="absolute m-0 cursor-pointer border-0 bg-transparent p-0 outline-none [-webkit-tap-highlight-color:transparent]"
              style={{ left: `${p.hit[0]}%`, top: `${p.hit[1]}%`, width: `${HIT_SIZE[0]}%`, height: `${HIT_SIZE[1]}%`, clipPath: HIT_CLIP }}
              aria-pressed={id === selectedId}
              aria-label={s.aria}
              onClick={() => pick(id)}
              onMouseEnter={() => setHover(id)}
              onMouseLeave={() => setHover(null)}
              onFocus={(e) => setFocus(e.currentTarget.matches(':focus-visible') ? id : null)}
              onBlur={() => setFocus(null)}
            />
          );
        })}

        {summaries.map((s) => {
          const id = s.compartment.id;
          const sel = id === selectedId;
          const lifted = hover === id || focus === id;
          const tone = statusTone(s.status);
          const style: CSSProperties = {
            left: `${TWIN_PLACEMENT[id].label[0]}%`,
            top: `${TWIN_PLACEMENT[id].label[1]}%`,
            transform: `translate(-50%, -50%) scale(${sel ? 1.08 : lifted ? 1.04 : 1})`,
          };
          return (
            <span
              key={id}
              aria-hidden="true"
              style={style}
              className={cn(
                'pointer-events-none absolute inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-[14px] border pl-2 pr-2.5 text-caption font-semibold shadow-md',
                '[transition:transform_var(--motion-base)_var(--ease-pop),background-color_var(--motion-base)]',
                sel ? 'border-text bg-text text-surface' : 'border-border bg-surface text-text',
              )}
            >
              <StatusIcon tone={tone} size={14} />
              C{s.compartment.number} · {s.compartment.crop}
              <span className="opacity-45">·</span>
              <span className={cn('font-semibold', sel ? 'text-inherit' : TONE_TEXT[tone])}>{STATUS_WORD[s.status]}</span>
            </span>
          );
        })}

        {markers.map((m) => (
          <AlarmMarker
            key={m.alarm.id}
            kind={markerKind(m.alarm.severity, true)}
            x={m.x}
            y={m.y}
            title={m.title}
            detail={m.detail}
            label={`${m.alarm.severity === 'alarm' ? 'Alarm' : 'Warning'} in Compartment ${m.compartmentId.slice(1)}: ${m.title}, ${m.detail}. Select compartment`}
            onClick={() => pick(m.compartmentId)}
          />
        ))}

        {tip && <TwinTooltip summary={tip} placement={TWIN_PLACEMENT[tip.compartment.id].tip as TipPlacement} />}
      </div>
    </div>
  );

  if (!selected) return null;
  const is3d = view === '3d';

  return (
    <section aria-labelledby="twin-title" className="overflow-hidden rounded-lg border border-border bg-surface shadow-sm desktop:grid desktop:grid-cols-[minmax(0,1fr)_340px]">
      {/* Below 1280 px: title and compartment switcher above the scene. */}
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4 desktop:hidden">
        <div className="min-w-0 flex-[1_1_200px]">
          <h2 id="twin-title" className="text-h3">
            Digital twin · Site A
          </h2>
          <p className="text-caption text-text-3">2D plan is the default on tablet. Switch to 3D at any time.</p>
        </div>
        <div role="group" aria-label="Select compartment" className={segTrack}>
          {summaries.map((s) => (
            <button
              key={s.compartment.id}
              type="button"
              aria-pressed={s.compartment.id === selectedId}
              aria-label={s.aria}
              onClick={() => pick(s.compartment.id)}
              className={cn(segItem, segSizes.lg)}
            >
              <StatusIcon tone={statusTone(s.status)} size={16} />C{s.compartment.number}
            </button>
          ))}
        </div>
      </div>

      {/* 3D: controls float over the scene. 2D: toolbar, plan and legend each get their own row. */}
      <div className={cn('twin-sky relative min-w-0 overflow-hidden', is3d ? 'min-h-[360px] tablet:min-h-[540px]' : 'flex flex-col gap-5 p-4 sm:p-6')}>
        {view === '3d' ? (
          scene3d
        ) : (
          <PlanView summaries={summaries} markers={markers} selectedId={selectedId} onSelect={pick} />
        )}

        <div className={cn('flex flex-wrap items-center gap-2', is3d ? 'absolute left-4 right-4 top-4 z-[4]' : 'order-first')}>
          <SegmentedControl<TwinView>
            label="View mode"
            value={view}
            onChange={(v) => {
              setHover(null);
              onViewChange(v);
            }}
            options={[
              { value: '3d', label: '3D twin', icon: <Box size={16} aria-hidden="true" /> },
              { value: '2d', label: '2D plan', icon: <Grid2x2 size={16} aria-hidden="true" /> },
            ]}
          />
          {view === '3d' && (
            <div role="group" aria-label="Scene layers" className="twin-glass hidden flex-wrap gap-0.5 p-[3px] sm:flex">
              {LAYERS.map((l) => (
                <button
                  key={l.key}
                  type="button"
                  aria-pressed={layers[l.key]}
                  onClick={() => setLayers((prev) => ({ ...prev, [l.key]: !prev[l.key] }))}
                  className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-transparent bg-transparent px-2.5 text-caption font-semibold text-text-3 transition-colors hover:text-text focus-ring-tight aria-pressed:bg-surface aria-pressed:text-text"
                >
                  <span className="h-2.5 w-2.5 flex-none rounded-[2px] border border-border-strong" style={{ background: l.swatch }} />
                  {l.label}
                </button>
              ))}
            </div>
          )}
          <span className="ml-auto inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-sm border border-border bg-[var(--glass-bg)] px-2 text-caption font-semibold text-text-2">
            {night ? <Moon size={14} aria-hidden="true" /> : <Sun size={14} aria-hidden="true" />}
            {night ? 'Night' : 'Day'}
            <span className="hidden sm:inline">
              {' '}
              · <span className="tabular">{clock}</span>
            </span>
          </span>
        </div>

        <div className={cn('twin-glass px-3 py-2', is3d ? 'absolute bottom-4 left-4 z-[4] max-w-[calc(100%-32px)] tablet:max-w-[64%]' : 'self-start')}>
          <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 text-[11px] font-medium leading-4 text-text-2">
            {(['ok', 'warning', 'alarm'] as const).map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5">
                <StatusIcon tone={t} size={14} />
                {t === 'ok' ? 'Normal' : t === 'warning' ? 'Warning' : 'Alarm'}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-alarm-solid shadow-[0_0_0_3px_var(--alarm-bg)]" />
              Alarm location
            </span>
            {is3d && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-[3px] w-3.5 rounded-[2px] bg-[var(--sc-pipe)]" />
                  Heating
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 border-t-2 border-dashed border-[var(--sc-co2)]" />
                  CO₂
                </span>
              </>
            )}
            {night && view === '3d' && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-[3px] w-3.5 rounded-[2px] bg-[var(--sc-led)] shadow-[0_0_6px_var(--sc-led)]" />
                Grow light
              </span>
            )}
          </div>
        </div>

        {view === '3d' && (
          <div role="group" aria-label="Camera" className="twin-glass absolute bottom-4 right-4 z-[4] hidden gap-0.5 p-[3px] sm:flex">
            {[
              { label: 'Zoom out', icon: ZoomOut, run: () => setZoom((z) => Math.max(ZOOM.min, Math.round((z - ZOOM.step) * 10) / 10)) },
              { label: 'Zoom in', icon: ZoomIn, run: () => setZoom((z) => Math.min(ZOOM.max, Math.round((z + ZOOM.step) * 10) / 10)) },
              { label: 'Reset view', icon: LocateFixed, run: () => setZoom(1) },
            ].map(({ label, icon: Icon, run }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                onClick={run}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-text-2 transition-colors hover:bg-surface-3 hover:text-text focus-ring-tight desktop:h-9 desktop:w-9"
              >
                <Icon size={18} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Desktop: list and assistant beside the scene. */}
      <div className="hidden min-w-0 flex-col gap-3 border-l border-border p-4 desktop:flex">
        <div className="flex items-baseline justify-between gap-2 px-1">
          <h2 className="text-h3" id="twin-list-title">
            Compartments
          </h2>
          <span className="text-caption text-text-3">Click the twin or a row</span>
        </div>
        <CompartmentList summaries={summaries} selectedId={selectedId} onSelect={pick} onHover={setHover} />
        <div className="mt-auto">
          <ClimateAssistantCard compartmentNumber={selected.compartment.number} suggestion={suggestion} />
        </div>
      </div>

      {/* Below 1280 px the assistant spans the card. */}
      <div className="border-t border-border p-4 desktop:hidden">
        <ClimateAssistantCard compartmentNumber={selected.compartment.number} suggestion={suggestion} wide />
      </div>
    </section>
  );
}
