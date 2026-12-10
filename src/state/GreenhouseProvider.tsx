import { useMemo, useReducer, type ReactNode } from 'react';
import { initialAlarms } from '@/data/alarms';
import { initialSetpointHistory } from '@/data/setpoints';
import { CURRENT_USER, DEFAULT_COMPARTMENT, INITIAL_SETPOINTS } from '@/data/site';
import { useLiveClimate, type LiveClimateOptions } from '@/hooks/useLiveClimate';
import { siteNow } from '@/lib/clock';
import { GreenhouseContext, LiveClimateContext } from './context';
import { greenhouseReducer, type GreenhouseState, type SetpointChangeInput } from './greenhouse';

function createInitialState(): GreenhouseState {
  const now = siteNow();
  return {
    selectedId: DEFAULT_COMPARTMENT,
    setpoints: INITIAL_SETPOINTS,
    setpointHistory: initialSetpointHistory(now),
    alarms: initialAlarms(now),
  };
}

interface Props {
  children: ReactNode;
  /** Override the live update rate (tests use a long interval). */
  liveOptions?: LiveClimateOptions;
}

/** Holds shared app state and the live sensor feed. */
export function GreenhouseProvider({ children, liveOptions }: Props) {
  const [state, dispatch] = useReducer(greenhouseReducer, undefined, createInitialState);
  const live = useLiveClimate(liveOptions);

  const value = useMemo(
    () => ({
      ...state,
      selectCompartment: (id: GreenhouseState['selectedId']) => dispatch({ type: 'selectCompartment', id }),
      applySetpoints: (id: GreenhouseState['selectedId'], next: GreenhouseState['setpoints'][typeof id], changes: SetpointChangeInput[]) =>
        dispatch({ type: 'applySetpoints', id, next, changes, at: siteNow(), by: CURRENT_USER.short }),
      acknowledgeAlarm: (alarmId: string) =>
        dispatch({ type: 'acknowledgeAlarm', alarmId, at: siteNow(), by: CURRENT_USER.short }),
    }),
    [state],
  );

  return (
    <GreenhouseContext.Provider value={value}>
      <LiveClimateContext.Provider value={live}>{children}</LiveClimateContext.Provider>
    </GreenhouseContext.Provider>
  );
}
