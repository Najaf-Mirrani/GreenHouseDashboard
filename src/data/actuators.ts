import type { ActuatorState, CompartmentId, Reading } from '@/types';

const ENERGY_SCREEN: Record<CompartmentId, number> = { c1: 30, c2: 35, c3: 25, c4: 55 };
const BLACKOUT_SCREEN: Record<CompartmentId, number> = { c1: 0, c2: 0, c3: 0, c4: 100 };

/** Screen and vent positions for a compartment, derived from its live reading. */
export function actuatorsFor(id: CompartmentId, reading: Reading): ActuatorState[] {
  const leeward = reading.window;
  const windward = Math.max(0, (leeward - 20) * 0.6);
  return [
    { id: 'energy', label: 'Energy screen', kind: 'screen', position: ENERGY_SCREEN[id] },
    { id: 'blackout', label: 'Blackout screen', kind: 'screen', position: BLACKOUT_SCREEN[id] },
    { id: 'lee', label: 'Vents · leeward', kind: 'vent', position: leeward },
    { id: 'wind', label: 'Vents · windward', kind: 'vent', position: windward },
  ];
}
