import { createContext } from 'react';
import type { CompartmentId, Setpoints } from '@/types';
import type { LiveClimate } from '@/hooks/useLiveClimate';
import type { GreenhouseState } from './greenhouse';

export interface GreenhouseActions {
  selectCompartment: (id: CompartmentId) => void;
  /** Persist new setpoints; `changes` are human-readable lines for the history log. */
  applySetpoints: (id: CompartmentId, next: Setpoints, changes: string[]) => void;
  acknowledgeAlarm: (alarmId: string) => void;
}

export const GreenhouseContext = createContext<(GreenhouseState & GreenhouseActions) | null>(null);
export const LiveClimateContext = createContext<LiveClimate | null>(null);
