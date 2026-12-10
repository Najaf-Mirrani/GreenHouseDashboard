import { useMemo } from 'react';
import type { Alarm, Compartment, CompartmentId, Reading, Setpoints, Status } from '@/types';
import { actuatorsFor } from '@/data/actuators';
import { targetTemperature } from '@/data/climate';
import { COMPARTMENTS } from '@/data/site';
import { attentionSubject, attentionText, compartmentAria, compartmentStatus } from '@/data/twin';
import { t } from '@/i18n';
import { alarmText } from '@/i18n/labels';
import { hourOfDay } from '@/lib/clock';
import { formatDuration, formatNumber } from '@/lib/format';
import { useClimate, useGreenhouse } from './useGreenhouse';

export interface CompartmentSummary {
  compartment: Compartment;
  status: Status;
  reading: Reading;
  setpoints: Setpoints;
  /** Temperature target right now (day, night or ramp). */
  target: number;
  /** "Humidity above limit · 12 min", "All values within limits". */
  attention: string;
  /** One lower-case word for the site health line: "humidity", "heating"; empty when all is fine. */
  issue: string;
  /** Full spoken summary for buttons that select the compartment. */
  aria: string;
  vents: number;
  /** "Vents 18 %" */
  ventText: string;
  /** Short screen state for tiles: "open", "35 %". */
  screenShort: string;
  /** "Screen 35 % closed", "Screen open", "Blackout open". */
  screenText: string;
}

export interface TwinMarker {
  alarm: Alarm;
  compartmentId: CompartmentId;
  x: number;
  y: number;
  /** "Humidity 87 %" */
  title: string;
  /** "Sensor box 2B · 12 min" */
  detail: string;
}

function screenState(c: Compartment, reading: Reading) {
  const actuators = actuatorsFor(c.id, reading);
  const energy = actuators.find((a) => a.id === 'energy')?.position ?? 0;
  const blackout = actuators.find((a) => a.id === 'blackout')?.position ?? 0;
  // Chrysanthemum houses are short-day crops: the blackout screen is the one that matters.
  if (c.crop === 'Chrysant') {
    return {
      short: blackout ? `${blackout} %` : t('twin:state.open'),
      text: blackout ? t('twin:state.blackoutClosed', { pct: blackout }) : t('twin:state.blackoutOpen'),
    };
  }
  return {
    short: energy ? `${energy} %` : t('twin:state.open'),
    text: energy ? t('twin:state.screenClosed', { pct: energy }) : t('twin:state.screenOpen'),
  };
}

/** Marker label for an alarm pinned in the twin. Measured alarms show the live value. */
export function markerText(alarm: Alarm, reading: Reading, now: number): { title: string; detail: string } {
  const text = alarmText(alarm);
  const device = text.device ?? '';
  if (alarm.metric === 'humidity') {
    return { title: t('twin:marker.humidity', { value: formatNumber(reading.humidity) }), detail: `${device} · ${formatDuration(now - alarm.startedAt)}` };
  }
  const subject = text.title.replace(new RegExp(t('twin:marker.subjectStrip')), '');
  const reference = text.reference.replace(t('twin:marker.refLong'), t('twin:marker.refShort'));
  return { title: `${subject} ${text.reading}`, detail: `${device} · ${reference}` };
}

/** Live per-compartment summaries and the alarm markers for the site twin. */
export function useSiteTwin() {
  const { setpoints, alarms } = useGreenhouse();
  const { compartments, updatedAt } = useClimate();

  return useMemo(() => {
    const summaries = COMPARTMENTS.map((c): CompartmentSummary => {
      const climate = compartments[c.id];
      const sp = setpoints[c.id];
      const reading = climate.current;
      const status = compartmentStatus(c.id, climate, sp, alarms);
      const attention = attentionText(c.id, climate, sp, alarms);
      const screen = screenState(c, reading);
      const vents = Math.round(reading.window);
      return {
        compartment: c,
        status,
        reading,
        setpoints: sp,
        target: targetTemperature(hourOfDay(reading.time), sp),
        attention,
        issue: attentionSubject(c.id, climate, sp, alarms),
        aria: compartmentAria(c, status, reading, attention),
        vents,
        ventText: t('twin:state.vents', { pct: vents }),
        screenShort: screen.short,
        screenText: screen.text,
      };
    });

    const markers: TwinMarker[] = alarms.flatMap((a) => {
      const at = a.location?.twin;
      if (a.status === 'resolved' || !at) return [];
      return [{ alarm: a, compartmentId: a.compartmentId, x: at.x, y: at.y, ...markerText(a, compartments[a.compartmentId].current, updatedAt) }];
    });

    const byId = Object.fromEntries(summaries.map((s) => [s.compartment.id, s])) as Record<CompartmentId, CompartmentSummary>;
    return { summaries, byId, markers, now: updatedAt };
  }, [alarms, compartments, setpoints, updatedAt]);
}
