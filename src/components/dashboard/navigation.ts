import { Bell, ChartColumn, Droplet, LayoutGrid, SlidersHorizontal, Thermometer, type LucideIcon } from 'lucide-react';

/** Navigation id; the label is `shell:nav.<id>`, translated at render. */
export type NavId = 'overview' | 'climate' | 'irrigation' | 'alarms' | 'reports' | 'settings';

export interface NavItem {
  to: string;
  id: NavId;
  icon: LucideIcon;
  /** Shows the active-alarm count badge. */
  showsAlarmCount?: boolean;
  /** Included in the mobile bottom bar. */
  mobile?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', id: 'overview', icon: LayoutGrid, mobile: true },
  { to: '/climate', id: 'climate', icon: Thermometer, mobile: true },
  { to: '/irrigation', id: 'irrigation', icon: Droplet },
  { to: '/alarms', id: 'alarms', icon: Bell, showsAlarmCount: true, mobile: true },
  { to: '/reports', id: 'reports', icon: ChartColumn, mobile: true },
  { to: '/settings', id: 'settings', icon: SlidersHorizontal },
];
