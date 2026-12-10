import type { AlarmSeverity } from '@/types';

export type MarkerKind = 'alarm' | 'warning' | 'ack';

/** Active alarms and warnings pulse in their colour; everything else gets the quiet acknowledged marker. */
export const markerKind = (severity: AlarmSeverity, active: boolean): MarkerKind => (!active || severity === 'info' ? 'ack' : severity);
