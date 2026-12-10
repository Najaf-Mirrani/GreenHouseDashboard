import type { Alarm, CompartmentId, SetpointChange, Setpoints } from '@/types';

/** One changed setpoint, as passed to `applySetpoints`. */
export type SetpointChangeInput = Pick<SetpointChange, 'key' | 'from' | 'to'>;

/** App state that changes on user action (not on every sensor tick). */
export interface GreenhouseState {
  selectedId: CompartmentId;
  setpoints: Record<CompartmentId, Setpoints>;
  setpointHistory: SetpointChange[];
  alarms: Alarm[];
}

export type GreenhouseAction =
  | { type: 'selectCompartment'; id: CompartmentId }
  | { type: 'applySetpoints'; id: CompartmentId; next: Setpoints; changes: SetpointChangeInput[]; at: number; by: string }
  | { type: 'acknowledgeAlarm'; alarmId: string; at: number; by: string };

export function greenhouseReducer(state: GreenhouseState, action: GreenhouseAction): GreenhouseState {
  switch (action.type) {
    case 'selectCompartment':
      return { ...state, selectedId: action.id };
    case 'applySetpoints': {
      const entries: SetpointChange[] = action.changes.map((change, i) => ({
        id: `${action.at}-${i}`,
        compartmentId: action.id,
        ...change,
        at: action.at,
        by: action.by,
      }));
      return {
        ...state,
        setpoints: { ...state.setpoints, [action.id]: action.next },
        setpointHistory: [...entries, ...state.setpointHistory],
      };
    }
    case 'acknowledgeAlarm':
      return {
        ...state,
        alarms: state.alarms.map((a) =>
          a.id === action.alarmId && a.status === 'active'
            ? { ...a, status: 'acknowledged', acknowledgedBy: action.by, acknowledgedAt: action.at }
            : a,
        ),
      };
  }
}
