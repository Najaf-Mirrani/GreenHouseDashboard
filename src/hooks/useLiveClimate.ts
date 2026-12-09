import { useEffect, useMemo, useState } from 'react';
import type { CompartmentId, Reading } from '@/types';
import { COMPARTMENTS } from '@/data/site';
import { HISTORY_STEP, buildHistory, sample } from '@/data/climate';
import { HOUR, siteNow } from '@/lib/clock';

export interface CompartmentClimate {
  /** 24 h of 5-minute readings, oldest first; the last point is the live value. */
  history: Reading[];
  current: Reading;
  hourAgo: Reading;
}

export interface LiveClimate {
  /** False for a moment after start-up while the (simulated) climate computer connects. */
  connected: boolean;
  /** Simulated site time of the latest update, epoch ms. */
  updatedAt: number;
  compartments: Record<CompartmentId, CompartmentClimate>;
}

export interface LiveClimateOptions {
  /** Shortest and longest delay between sensor updates, ms. Defaults to 3–5 s. */
  minInterval?: number;
  maxInterval?: number;
  /** Simulated connection delay before the first data arrives, ms. Default 800. */
  connectDelay?: number;
}

/**
 * Simulates live sensor data for every compartment.
 *
 * A new sample arrives every 3–5 seconds (random, like real controllers polling at different
 * rates). Updates pause while the tab is hidden and resume immediately when it is visible again.
 * The 5-minute history is rebuilt only when a new 5-minute slot starts.
 */
export function useLiveClimate({ minInterval = 3000, maxInterval = 5000, connectDelay = 800 }: LiveClimateOptions = {}): LiveClimate {
  const [now, setNow] = useState(siteNow);
  const [connected, setConnected] = useState(connectDelay <= 0);

  useEffect(() => {
    if (connectDelay <= 0) return;
    const t = setTimeout(() => setConnected(true), connectDelay);
    return () => clearTimeout(t);
  }, [connectDelay]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const schedule = () => {
      const delay = minInterval + Math.random() * (maxInterval - minInterval);
      timer = setTimeout(() => {
        setNow(siteNow());
        schedule();
      }, delay);
    };

    const onVisibility = () => {
      clearTimeout(timer);
      if (document.visibilityState === 'visible') {
        setNow(siteNow());
        schedule();
      }
    };

    schedule();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [minInterval, maxInterval]);

  const slot = Math.floor(now / HISTORY_STEP);

  const histories = useMemo(
    () =>
      Object.fromEntries(COMPARTMENTS.map((c) => [c.id, buildHistory(c.id, slot * HISTORY_STEP)])) as Record<
        CompartmentId,
        Reading[]
      >,
    [slot],
  );

  return useMemo(() => {
    const compartments = Object.fromEntries(
      COMPARTMENTS.map((c) => {
        const current = sample(c.id, now, true);
        // Replace the last 5-minute point with the live value so the chart ends at "now".
        const history = [...histories[c.id].slice(0, -1), current];
        return [c.id, { history, current, hourAgo: sample(c.id, now - HOUR) }];
      }),
    ) as Record<CompartmentId, CompartmentClimate>;
    return { connected, updatedAt: now, compartments };
  }, [connected, now, histories]);
}
