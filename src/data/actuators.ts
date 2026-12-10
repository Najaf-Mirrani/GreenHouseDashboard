import type { ActuatorState, CompartmentId, Reading } from '@/types';
import { t } from '@/i18n';

const ENERGY_SCREEN: Record<CompartmentId, number> = { c1: 0, c2: 35, c3: 0, c4: 0 };
const BLACKOUT_SCREEN: Record<CompartmentId, number> = { c1: 0, c2: 0, c3: 0, c4: 0 };

/** Screen and vent positions for a compartment, derived from its live reading. */
export function actuatorsFor(id: CompartmentId, reading: Reading): ActuatorState[] {
  const leeward = reading.window;
  const windward = Math.max(0, (leeward - 20) * 0.6);
  return [
    { id: 'energy', label: t('twin:actuators.energy'), kind: 'screen', position: ENERGY_SCREEN[id] },
    { id: 'blackout', label: t('twin:actuators.blackout'), kind: 'screen', position: BLACKOUT_SCREEN[id] },
    { id: 'lee', label: t('twin:actuators.lee'), kind: 'vent', position: leeward },
    { id: 'wind', label: t('twin:actuators.wind'), kind: 'vent', position: windward },
  ];
}
