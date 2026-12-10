import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Box, Check, LayoutGrid } from 'lucide-react';
import type { Alarm, CompartmentId } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { buttonClasses } from '@/components/ui/button-styles';
import { MarkerDot } from '@/components/twin/AlarmMarker';
import { markerKind } from '@/components/twin/marker-kind';
import { SceneSvg, type SceneBindings } from '@/components/twin/SceneSvg';
import { SITE_MAP } from '@/components/twin/scenes/siteMap';
import { COMPARTMENTS } from '@/data/site';
import { alarmText, compartmentName } from '@/i18n/labels';
import { cn } from '@/lib/cn';
import { AlarmStatusBadge, SeverityBadge } from './AlarmBadges';
import { alarmRowText } from './alarm-text';

export type MapView = '3d' | '2d';

interface LocationCardProps {
  alarm: Alarm | undefined;
  now: number;
  view: MapView;
  onViewChange: (view: MapView) => void;
  compartmentLabel: (id: CompartmentId) => string;
  onAcknowledge: (id: string) => void;
  /** Select the alarm's compartment in the Overview twin. */
  onOpenInTwin: (alarm: Alarm) => void;
  /** Tablet: map and details side by side. */
  wide?: boolean;
  className?: string;
}

/** Compartment name tags on the small site map, % of the map. */
const MAP_TAGS: Record<CompartmentId, [number, number]> = {
  c1: [38.0, 27.5],
  c2: [63.5, 39.1],
  c3: [25.0, 43.0],
  c4: [50.5, 54.6],
};

/** 2×2 plan: C1 C2 on top, C3 C4 below. */
const PLAN_CELL: Record<CompartmentId, string> = {
  c1: 'row-start-1 col-start-1',
  c2: 'row-start-1 col-start-2',
  c3: 'row-start-3 col-start-1',
  c4: 'row-start-3 col-start-2',
};

const GLOW = { alarm: 'alarm', warning: 'warn', info: 'ok' } as const;

const PIN = { alarm: 'twin-pin-alarm', warning: 'twin-pin-warn', ack: 'twin-pin-ack' } as const;

/** Where an alarm is: a small 3D site map or a 2D plan, plus its details and actions. */
export function LocationCard({ alarm, now, view, onViewChange, compartmentLabel, onAcknowledge, onOpenInTwin, wide, className }: LocationCardProps) {
  const { t } = useTranslation('alarms');
  const loc = alarm?.location;
  const kind = alarm ? markerKind(alarm.severity, alarm.status === 'active') : 'ack';
  const bindings: SceneBindings = {};
  for (const c of COMPARTMENTS) {
    bindings[`${c.id}.mark`] = alarm && c.id === alarm.compartmentId ? `s-aura s-aura-${GLOW[alarm.severity]} is-sel` : 's-aura s-aura-none';
  }
  const shown = alarm ? alarmText(alarm) : null;
  const mapLabel =
    alarm && shown
      ? t('location.mapLabel', {
          title: shown.title,
          where: shown.where ?? t('location.unknownLocation'),
          compartment: compartmentName({ number: Number(alarm.compartmentId.slice(1)) }),
        })
      : t('location.mapLabelEmpty');
  const text = alarm ? alarmRowText(alarm, now) : null;

  return (
    <Card aria-labelledby="location-title" className={cn('min-w-0 overflow-hidden', className)}>
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0 flex-1">
          <h2 id="location-title" className="text-h3">
            {t('location.title')}
          </h2>
          <p className="text-caption text-text-3">{t('location.hint')}</p>
        </div>
        <div role="group" aria-label={t('location.mapView')} className="inline-flex rounded-md border border-border bg-surface-2 p-[3px]">
          {(['3d', '2d'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => onViewChange(v)}
              className={cn(
                'inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-sm border-0 px-3 text-meta font-semibold transition-colors focus-ring-tight desktop:h-8',
                view === v ? 'bg-surface text-text shadow-sm' : 'bg-transparent text-text-2 hover:text-text',
              )}
            >
              {v === '3d' ? <Box size={16} aria-hidden="true" /> : <LayoutGrid size={16} aria-hidden="true" />}
              {v === '3d' ? t('location.view3d') : t('location.view2d')}
            </button>
          ))}
        </div>
      </div>

      <div className={cn(wide && 'tablet:grid tablet:grid-cols-2')}>
        <div className={cn('twin-sky border-border', wide ? 'border-b tablet:border-b-0 tablet:border-r' : 'border-b')}>
          {view === '3d' ? (
            <div className="relative" role="img" aria-label={mapLabel}>
              <SceneSvg scene={SITE_MAP} bindings={bindings} className="block h-auto w-full" />
              {COMPARTMENTS.map((c) => (
                <span key={c.id} className="twin-tag-sm" style={{ left: `${MAP_TAGS[c.id][0]}%`, top: `${MAP_TAGS[c.id][1]}%` }}>
                  C{c.number}
                </span>
              ))}
              {loc && (
                <span className="twin-locate" style={{ left: `${loc.map[0]}%`, top: `${loc.map[1]}%` }}>
                  <MarkerDot kind={kind} small />
                </span>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 grid-rows-[auto_16px_auto] gap-x-2.5 p-4" role="img" aria-label={mapLabel}>
              {COMPARTMENTS.map((c) => {
                const here = alarm?.compartmentId === c.id;
                return (
                  <div
                    key={c.id}
                    className={cn(
                      'relative flex min-w-0 flex-col gap-2 rounded-lg border-2 border-ok-border bg-surface px-2.5 py-2',
                      PLAN_CELL[c.id],
                      here && 'shadow-[0_0_0_3px_var(--sc-select)]',
                    )}
                  >
                    <span className="text-caption font-semibold">{compartmentLabel(c.id)}</span>
                    <span className="twin-mini-floor block h-11 w-full">
                      {here && loc && <span className={cn('twin-pin', PIN[kind])} style={{ left: `${loc.plan[0]}%`, top: `${loc.plan[1]}%` }} />}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {alarm && shown && text ? (
          <div className="flex min-w-0 flex-col gap-3 px-5 pb-5 pt-4">
            <div className="flex flex-wrap gap-2">
              <SeverityBadge severity={alarm.severity} />
              <AlarmStatusBadge status={alarm.status} />
            </div>
            <div>
              <div className="font-mono text-meta text-text-3">{alarm.id}</div>
              <h3 className="text-h3">{shown.title}</h3>
              <p className="text-text-3">{text.detail}</p>
            </div>
            <dl className="m-0 grid grid-cols-2 gap-3">
              {[
                [t('location.location'), shown.where ?? '—'],
                [t('location.compartment'), compartmentLabel(alarm.compartmentId)],
                [t('location.started'), text.started],
                [t('location.duration'), text.duration],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-caption text-text-3">{label}</dt>
                  <dd className="m-0 font-semibold tabular">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-2">
              {alarm.status === 'active' && (
                <Button variant="primary" onClick={() => onAcknowledge(alarm.id)} aria-label={t('table.acknowledgeLabel', { id: alarm.id, title: shown.title })}>
                  <Check size={16} aria-hidden="true" />
                  {t('table.acknowledge')}
                </Button>
              )}
              <Link to="/" onClick={() => onOpenInTwin(alarm)} className={buttonClasses({ variant: 'secondary' })}>
                <Box size={16} aria-hidden="true" />
                {t('location.openInTwin')}
              </Link>
            </div>
          </div>
        ) : (
          <p className="px-5 py-6 text-text-3">{t('location.noneSelected')}</p>
        )}
      </div>
    </Card>
  );
}
