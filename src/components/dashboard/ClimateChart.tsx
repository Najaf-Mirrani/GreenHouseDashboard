import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts';
import type { Reading, Setpoints } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusIcon } from '@/components/ui/StatusIcon';
import { TabPanel, Tabs } from '@/components/ui/Tabs';
import { buildSeries, nightPeriods, niceScale, summarise, timeTicks, type ChartMetric, type ChartPoint } from '@/data/chart';
import { TEMPERATURE_DEAD_BAND } from '@/data/climate';
import { useElementWidth } from '@/hooks/useElementWidth';
import { t } from '@/i18n';
import { compartmentName, metricLabel } from '@/i18n/labels';
import { formatClock, formatNumber, withUnit } from '@/lib/format';

/* ------------------------------------------------------------------ */
/* Per-metric presentation                                             */
/* ------------------------------------------------------------------ */

/** Text per metric lives under `overview:chart.{tabs,titles,nouns}.<metric>`. */
interface MetricView {
  metric: ChartMetric;
  unit: string;
  decimals: number;
  axisSuffix: string;
}

const VIEWS: Record<ChartMetric, MetricView> = {
  temperature: { metric: 'temperature', unit: '°C', decimals: 1, axisSuffix: '°' },
  humidity: { metric: 'humidity', unit: '%', decimals: 0, axisSuffix: '%' },
  co2: { metric: 'co2', unit: 'ppm', decimals: 0, axisSuffix: '' },
  light: { metric: 'light', unit: 'µmol/m²/s', decimals: 0, axisSuffix: '' },
};

const CHART_METRICS = Object.keys(VIEWS) as ChartMetric[];

/** "Temperature vs target" */
const viewTitle = (view: MetricView) => t(`overview:chart.titles.${view.metric}`);
/** "Target" or "Limit" */
const referenceWord = (kind: 'target' | 'limit') => (kind === 'limit' ? t('overview:chart.limit') : t('overview:chart.target'));

const fmt = (v: number, view: MetricView) => withUnit(formatNumber(v, view.decimals), view.unit);

/* ------------------------------------------------------------------ */
/* Legend                                                              */
/* ------------------------------------------------------------------ */

function LegendLine({ dashed }: { dashed?: boolean }) {
  return (
    <svg width="20" height="8" aria-hidden="true" className="flex-none">
      <line
        x1="0"
        y1="4"
        x2="20"
        y2="4"
        stroke={dashed ? 'var(--series-target)' : 'var(--series-1)'}
        strokeWidth={dashed ? 1.5 : 2}
        strokeDasharray={dashed ? '6 4' : undefined}
      />
    </svg>
  );
}

function LegendSwatch({ color }: { color: string }) {
  return <span aria-hidden="true" className="h-2.5 w-4 flex-none rounded-[2px] border border-border" style={{ background: color }} />;
}

function Legend({ metric, setpoints }: { metric: ChartMetric; setpoints: Setpoints }) {
  const { t } = useTranslation('overview');
  const items: Array<{ key: string; mark: JSX.Element; text: string }> = [{ key: 'm', mark: <LegendLine />, text: t('chart.legend.measured') }];
  if (metric === 'temperature') {
    items.push(
      {
        key: 't',
        mark: <LegendLine dashed />,
        text: t('chart.legend.targetDayNight', { day: fmt(setpoints.dayTemp, VIEWS.temperature), night: fmt(setpoints.nightTemp, VIEWS.temperature) }),
      },
      { key: 'b', mark: <LegendSwatch color="var(--band)" />, text: t('chart.legend.deadBand', { value: formatNumber(TEMPERATURE_DEAD_BAND, 1) }) },
    );
  } else if (metric === 'humidity') {
    items.push({ key: 't', mark: <LegendLine dashed />, text: t('chart.legend.limit', { value: formatNumber(setpoints.humidityLimit, setpoints.humidityLimit % 1 ? 1 : 0) }) });
  } else if (metric === 'co2') {
    items.push(
      { key: 't', mark: <LegendLine dashed />, text: t('chart.legend.co2Target', { value: formatNumber(setpoints.co2Target, setpoints.co2Target % 1 ? 1 : 0) }) },
      { key: 'b', mark: <LegendSwatch color="var(--band)" />, text: t('chart.legend.co2Band') },
    );
  }
  items.push({ key: 'n', mark: <LegendSwatch color="var(--night)" />, text: t('chart.legend.night') });

  return (
    <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-caption text-text-2">
      {items.map((i) => (
        <li key={i.key} className="inline-flex items-center gap-2">
          {i.mark}
          {i.text}
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Chart pieces                                                        */
/* ------------------------------------------------------------------ */

const AXIS_TEXT = { fill: 'var(--text-3)', fontSize: 11 };

interface TickProps {
  x?: number | string;
  y?: number | string;
  payload?: { value: number };
}

function TimeTick({ x = 0, y = 0, payload, end }: TickProps & { end: number }) {
  const isNow = payload?.value === end;
  return (
    <text x={Number(x)} y={Number(y) + 14} textAnchor="middle" {...AXIS_TEXT} fontWeight={isNow ? 600 : 400}>
      {isNow ? t('overview:chart.now') : payload ? formatClock(payload.value) : ''}
    </text>
  );
}

function NowMarker({ cx = 0, cy = 0, label }: { cx?: number; cy?: number; label: string }) {
  const width = Math.max(50, label.length * 6.4 + 12);
  return (
    <g>
      <circle cx={cx} cy={cy} r={5} fill="var(--series-1)" stroke="var(--surface)" strokeWidth={2} />
      <rect x={cx + 9} y={cy - 11} width={width} height={22} rx={5} fill="var(--text)" />
      <text x={cx + 9 + width / 2} y={cy + 4} textAnchor="middle" fill="var(--surface)" fontSize={11} fontWeight={600}>
        {label}
      </text>
    </g>
  );
}

function ChartTooltip({ active, payload, view }: Partial<TooltipContentProps<number, string>> & { view: MetricView }) {
  const point = payload?.[0]?.payload as ChartPoint | undefined;
  if (!active || !point) return null;
  return (
    <div className="rounded-md border border-border bg-surface px-3 py-2 text-caption shadow-md">
      <div className="font-semibold tabular">{formatClock(point.time)}</div>
      <div className="mt-1 flex items-center gap-2 tabular">
        <LegendLine />
        {t('overview:chart.legend.measured')} <strong className="ml-auto pl-3">{fmt(point.value, view)}</strong>
      </div>
      {point.reference !== null && (
        <div className="flex items-center gap-2 tabular text-text-2">
          <LegendLine dashed />
          {referenceWord(view.metric === 'humidity' ? 'limit' : 'target')} <span className="ml-auto pl-3">{fmt(point.reference, view)}</span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export type ClimateChartState = 'ready' | 'loading' | 'no-data';

export interface ClimateChartProps {
  compartmentNumber: number;
  history: Reading[];
  setpoints: Setpoints;
  /** `loading` shows a skeleton, `no-data` the sensor-offline message. */
  state?: ClimateChartState;
  /** Time of the last reading, for the no-data message. */
  lastReadingAt?: number;
  className?: string;
}

/** 24 h trend card: series switch, legend, chart and summary stats (design: "Chart card"). */
export function ClimateChart({
  compartmentNumber,
  history,
  setpoints,
  state = 'ready',
  lastReadingAt,
  className,
}: ClimateChartProps) {
  const { t } = useTranslation('overview');
  const [metric, setMetric] = useState<ChartMetric>('temperature');
  const view = VIEWS[metric];
  const [figureRef, figureWidth] = useElementWidth<HTMLElement>();
  // Narrow charts get a label every 8 hours so the times don't collide.
  const tickHours = figureWidth > 0 && figureWidth < 520 ? 8 : 4;

  const series = useMemo(() => buildSeries(metric, history, setpoints), [metric, history, setpoints]);
  const points = series.points;
  const first = points[0];
  const last = points[points.length - 1];

  const scales = useMemo(() => {
    if (!first || !last) return null;
    const values = points.flatMap((p) => [p.value, ...(p.reference !== null ? [p.reference] : []), ...(p.band ?? [])]);
    return {
      y: niceScale(values, metric === 'temperature' ? 5 : 6),
      xTicks: [...timeTicks(first.time, last.time, tickHours), last.time],
      nights: nightPeriods(first.time, last.time),
    };
  }, [points, first, last, metric, tickHours]);

  const summary = useMemo(() => (points.length ? summarise(metric, series) : null), [metric, series, points.length]);

  const kind = series.referenceKind ? t(`chart.refWord.${series.referenceKind}`) : '';
  const noun = t(`chart.nouns.${metric}`);
  const description =
    last && summary
      ? [
          series.referenceKind ? t('chart.description.introRef', { noun, kind }) : t('chart.description.intro', { noun }),
          last.reference !== null && series.referenceKind
            ? t('chart.description.nowRef', { value: fmt(last.value, view), ref: fmt(last.reference, view), kind })
            : t('chart.description.now', { value: fmt(last.value, view) }),
          t('chart.description.stats', { avg: fmt(summary.average, view), min: fmt(summary.min.value, view), max: fmt(summary.max.value, view) }),
        ].join(' ')
      : '';
  const tabs = CHART_METRICS.map((m) => ({ value: m, label: t(`chart.tabs.${m}`) }));

  return (
    <Card className={className} aria-busy={state === 'loading' || undefined}>
      <CardHeader
        title={t('chart.title', { metric: metricLabel(metric), compartment: compartmentName({ number: compartmentNumber }) })}
        subtitle={t('chart.subtitle')}
      >
        <Tabs idPrefix="trend" label={t('chart.tabsLabel')} variant="segmented" items={tabs} value={metric} onChange={setMetric} />
      </CardHeader>

      <TabPanel idPrefix="trend" value={metric} className="flex flex-1 flex-col gap-3 px-5 pb-5 pt-4">
        {state === 'loading' && (
          <div className="flex flex-1 flex-col gap-3">
            <span className="sr-only">{t('chart.loading')}</span>
            <Skeleton width="60%" height={14} />
            <Skeleton className="min-h-[150px] flex-1" />
          </div>
        )}

        {state === 'no-data' && (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-7 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-warn-bg">
              <StatusIcon tone="warning" color="text" size={18} />
            </span>
            <p className="font-semibold">
              {lastReadingAt ? t('chart.noReadingsSince', { time: formatClock(lastReadingAt) }) : t('chart.noReadings')}
            </p>
            <p className="max-w-[280px] text-meta text-text-3">{t('chart.sensorOffline')}</p>
            <Button size="sm" className="mt-1">
              {t('chart.viewSensor')}
            </Button>
          </div>
        )}

        {state === 'ready' && scales && last && summary && (
          <>
            <Legend metric={metric} setpoints={setpoints} />

            <figure ref={figureRef} className="relative m-0 h-[300px] tablet:h-[380px] desktop:h-auto desktop:min-h-[380px] desktop:flex-1">
              <figcaption className="sr-only">{description}</figcaption>
              <div className="absolute inset-0" role="img" aria-label={description}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={points} margin={{ top: 12, right: 64, bottom: 4, left: 0 }}>
                    <CartesianGrid vertical={false} stroke="var(--border)" />
                    {scales.nights.map((n) => (
                      <ReferenceArea
                        key={n.from}
                        x1={n.from}
                        x2={n.to}
                        fill="var(--night)"
                        fillOpacity={1}
                        ifOverflow="hidden"
                        label={n.to - n.from > 4 * 3_600_000 ? { value: t('chart.nightSetpoint'), position: 'insideTop', offset: 8, ...AXIS_TEXT } : undefined}
                      />
                    ))}
                    <XAxis
                      dataKey="time"
                      type="number"
                      scale="time"
                      domain={[first?.time ?? 0, last.time]}
                      ticks={scales.xTicks}
                      tick={(p: TickProps) => <TimeTick {...p} end={last.time} />}
                      tickLine={{ stroke: 'var(--border)' }}
                      tickSize={4}
                      axisLine={false}
                      interval={0}
                      height={24}
                    />
                    <YAxis
                      domain={scales.y.domain}
                      ticks={scales.y.ticks}
                      tickFormatter={(v: number) => `${formatNumber(v, v % 1 ? 1 : 0)}${view.axisSuffix}`}
                      tick={AXIS_TEXT}
                      axisLine={false}
                      tickLine={false}
                      width={44}
                    />
                    {series.points.some((p) => p.band) && (
                      <Area dataKey="band" stroke="none" fill="var(--band)" fillOpacity={1} isAnimationActive={false} activeDot={false} connectNulls={false} />
                    )}
                    {series.referenceKind && (
                      <Line
                        dataKey="reference"
                        stroke="var(--series-target)"
                        strokeWidth={1.5}
                        strokeDasharray="6 4"
                        dot={false}
                        activeDot={false}
                        isAnimationActive={false}
                        connectNulls={false}
                      />
                    )}
                    <Line
                      dataKey="value"
                      stroke="var(--series-1)"
                      strokeWidth={2}
                      strokeLinejoin="round"
                      dot={false}
                      activeDot={{ r: 5, fill: 'var(--series-1)', stroke: 'var(--surface)', strokeWidth: 2 }}
                      isAnimationActive={false}
                    />
                    <ReferenceDot x={last.time} y={last.value} shape={<NowMarker label={fmt(last.value, view)} />} ifOverflow="visible" />
                    <Tooltip
                      content={<ChartTooltip view={view} />}
                      cursor={{ stroke: 'var(--border-strong)', strokeWidth: 1 }}
                      isAnimationActive={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </figure>

            <DataTable points={points} view={view} referenceKind={series.referenceKind} />

            <dl className="m-0 mt-auto grid grid-cols-2 gap-4 border-t border-border pt-3 tablet:grid-cols-4">
              <Stat label={t('chart.stats.average')} value={fmt(summary.average, view)} />
              <Stat label={t('chart.stats.min', { time: formatClock(summary.min.time) })} value={fmt(summary.min.value, view)} />
              <Stat label={t('chart.stats.max', { time: formatClock(summary.max.time) })} value={fmt(summary.max.value, view)} />
              <Stat label={summary.extra.label} value={withUnit(formatNumber(summary.extra.value, summary.extra.decimals), summary.extra.unit)} />
            </dl>
          </>
        )}
      </TabPanel>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-caption text-text-3">{label}</dt>
      <dd className="m-0 text-h3 font-semibold tabular">{value}</dd>
    </div>
  );
}

/** Hourly values for screen-reader users (the chart itself is an image). */
function DataTable({ points, view, referenceKind }: { points: ChartPoint[]; view: MetricView; referenceKind: 'target' | 'limit' | null }) {
  const { t } = useTranslation('overview');
  const hourly = points.filter((_, i) => i % 12 === 0 || i === points.length - 1);
  return (
    // Tables ignore the 1 px height of sr-only and would stretch the page, so hide a wrapper instead.
    <div className="sr-only">
      <table>
        <caption>{t('chart.tableCaption', { title: viewTitle(view) })}</caption>
        <thead>
          <tr>
            <th scope="col">{t('chart.time')}</th>
            <th scope="col">{t('chart.legend.measured')}</th>
            {referenceKind && <th scope="col">{referenceWord(referenceKind)}</th>}
          </tr>
        </thead>
        <tbody>
          {hourly.map((p) => (
            <tr key={p.time}>
              <th scope="row">{formatClock(p.time)}</th>
              <td>{fmt(p.value, view)}</td>
              {referenceKind && <td>{p.reference !== null ? fmt(p.reference, view) : '—'}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
