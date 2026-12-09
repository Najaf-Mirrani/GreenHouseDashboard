import { Bell, ChartColumn, Droplet, LayoutGrid, SlidersHorizontal, Thermometer, type LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Shows the active-alarm count badge. */
  showsAlarmCount?: boolean;
  /** Included in the mobile bottom bar. */
  mobile?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Overview', icon: LayoutGrid, mobile: true },
  { to: '/climate', label: 'Climate', icon: Thermometer, mobile: true },
  { to: '/irrigation', label: 'Irrigation', icon: Droplet },
  { to: '/alarms', label: 'Alarms', icon: Bell, showsAlarmCount: true, mobile: true },
  { to: '/reports', label: 'Reports', icon: ChartColumn, mobile: true },
  { to: '/settings', label: 'Settings', icon: SlidersHorizontal },
];
