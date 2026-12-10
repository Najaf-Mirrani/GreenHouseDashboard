import type en from '../en/shell';

const shell: typeof en = {
  documentTitle: '{{title}} · GreenHouse',
  skipToContent: 'Naar de inhoud',
  loading: 'Dashboard laden…',
  nav: {
    label: 'Hoofdmenu',
    overview: 'Overzicht',
    climate: 'Klimaat',
    irrigation: 'Watergift',
    alarms: 'Alarmen',
    reports: 'Rapporten',
    settings: 'Instellingen',
    activeAlarms_one: 'actief alarm',
    activeAlarms_other: 'actieve alarmen',
  },
  sidebar: {
    autopilot: 'Klimaat-autopiloot',
    on: 'AAN',
    off: 'UIT',
    adjustments_one: '{{count}} automatische aanpassing vandaag. Nieuwe instelwaarden keur je nog altijd zelf goed.',
    adjustments_other: '{{count}} automatische aanpassingen vandaag. Nieuwe instelwaarden keur je nog altijd zelf goed.',
    controllersOnline: '{{online}}/{{total}} regelaars online',
    synced: ', gesynchroniseerd {{time}}',
    railAutopilot: 'Autopiloot',
    railOn: 'aan',
    railOff: 'uit',
  },
  site: {
    switchLabel: 'Locatie wisselen: {{name}}, {{location}}',
    summary_one: '{{region}} · {{area}} ha · {{count}} afdeling',
    summary_other: '{{region}} · {{area}} ha · {{count}} afdelingen',
    current: 'Huidige locatie',
    otherSites: 'Andere locaties zitten niet in deze demo.',
  },
  topBar: {
    search: 'Zoek afdeling, sensor, alarm',
    searchToggle: 'Zoeken',
    // Compact badge in the top bar: the glossary's Zonsopkomst/Zonsondergang squeezed the search field at 1440 px.
    sunrise: 'Zon op {{time}}',
    sunset: 'Zon onder {{time}}',
    outsideConditions: 'Weer buiten',
    outside: 'buiten',
    themeToDark: 'Donker thema gebruiken',
    themeToLight: 'Licht thema gebruiken',
    account: 'Accountmenu: {{name}}, {{role}}',
  },
  roles: { headGrower: 'teeltmanager' },
  compass: { N: 'N', NE: 'NO', E: 'O', SE: 'ZO', S: 'Z', SW: 'ZW', W: 'W', NW: 'NW' },
  live: {
    updated: 'Live · bijgewerkt',
    connecting: 'Verbinden met klimaatcomputer…',
  },
  placeholder: {
    eyebrow: 'Alle afdelingen · {{location}}',
    title: '{{title}} zit niet in dit prototype',
    body: 'Dit concept richt zich op klimaatbewaking en -regeling. Overzicht, Klimaat en Alarmen zijn volledig uitgewerkt en werken.',
    back: 'Terug naar overzicht',
  },
  notFound: {
    title: 'Pagina niet gevonden',
    description: 'De pagina die je zoekt bestaat niet.',
    back: 'Naar overzicht',
  },
  ui: {
    close: 'Sluiten',
    dismiss: 'Sluiten',
    on: 'Aan',
    off: 'Uit',
  },
};
export default shell;
