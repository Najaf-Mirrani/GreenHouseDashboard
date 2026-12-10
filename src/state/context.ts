import { createContext } from 'react';
import type { CompartmentId, Setpoints } from '@/types';
import type { LiveClimate } from '@/hooks/useLiveClimate';
import type { GreenhouseState, SetpointChangeInput } from './greenhouse';

export interface GreenhouseActions {
  selectCompartment: (id: CompartmentId) => void;
  /** Persist new setpoints; `changes` (setpoint, old and new value) go to the history log. */
  applySetpoints: (id: CompartmentId, next: Setpoints, changes: SetpointChangeInput[]) => void;
  acknowledgeAlarm: (alarmId: string) => void;
}

export const GreenhouseContext = createContext<(GreenhouseState & GreenhouseActions) | null>(null);
export const LiveClimateContext = createContext<LiveClimate | null>(null);
