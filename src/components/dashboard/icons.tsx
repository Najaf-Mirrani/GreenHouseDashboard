import { Cloud, Droplet, Sun, Thermometer } from 'lucide-react';
import type { ComponentType, ReactNode, SVGProps } from 'react';
import type { MetricKey } from '@/types';

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };

function svgIcon(paths: ReactNode, displayName: string) {
  function Icon({ size = 18, ...rest }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...rest}
      >
        {paths}
      </svg>
    );
  }
  Icon.displayName = displayName;
  return Icon;
}

/** Roof vent (from the design; no Lucide equivalent). */
export const VentIcon = svgIcon(
  <>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 11h18" />
    <path d="M7 11l3-4h4l3 4" />
  </>,
  'VentIcon',
);

/** Thermal / blackout screen (from the design). */
export const ScreenIcon = svgIcon(
  <>
    <path d="M3 4h18" />
    <path d="M5 4v10h14V4" />
    <path d="M5 8h14M5 11h14" />
    <path d="M12 14v5" />
  </>,
  'ScreenIcon',
);

export const METRIC_ICONS: Record<MetricKey, ComponentType<IconProps>> = {
  temperature: Thermometer,
  humidity: Droplet,
  co2: Cloud,
  light: Sun,
  window: VentIcon,
};
