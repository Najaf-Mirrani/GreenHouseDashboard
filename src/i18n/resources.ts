import enCommon from './locales/en/common';
import enShell from './locales/en/shell';
import enOverview from './locales/en/overview';
import enTwin from './locales/en/twin';
import enClimate from './locales/en/climate';
import enAlarms from './locales/en/alarms';
import nlCommon from './locales/nl/common';
import nlShell from './locales/nl/shell';
import nlOverview from './locales/nl/overview';
import nlTwin from './locales/nl/twin';
import nlClimate from './locales/nl/climate';
import nlAlarms from './locales/nl/alarms';

export const resources = {
  en: { common: enCommon, shell: enShell, overview: enOverview, twin: enTwin, climate: enClimate, alarms: enAlarms },
  nl: { common: nlCommon, shell: nlShell, overview: nlOverview, twin: nlTwin, climate: nlClimate, alarms: nlAlarms },
} as const;

export const NAMESPACES = ['common', 'shell', 'overview', 'twin', 'climate', 'alarms'] as const;
