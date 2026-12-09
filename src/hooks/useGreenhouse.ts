import { useContext } from 'react';
import { GreenhouseContext, LiveClimateContext } from '@/state/context';
import { getCompartment } from '@/data/site';

/** Shared app state and actions. */
export function useGreenhouse() {
  const ctx = useContext(GreenhouseContext);
  if (!ctx) throw new Error('useGreenhouse must be used inside <GreenhouseProvider>');
  return ctx;
}

/** The live sensor feed for all compartments. */
export function useClimate() {
  const ctx = useContext(LiveClimateContext);
  if (!ctx) throw new Error('useClimate must be used inside <GreenhouseProvider>');
  return ctx;
}

/** The compartment picked in the top bar, with its setpoints and live data. */
export function useSelectedCompartment() {
  const { selectedId, setpoints } = useGreenhouse();
  const climate = useClimate();
  return {
    compartment: getCompartment(selectedId),
    setpoints: setpoints[selectedId],
    climate: climate.compartments[selectedId],
    updatedAt: climate.updatedAt,
  };
}
