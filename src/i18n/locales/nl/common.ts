import type en from '../en/common';

const common: typeof en = {
  appName: 'GreenHouse',
  status: { normal: 'Normaal', warning: 'Waarschuwing', alarm: 'Alarm' },
  statusShort: { normal: 'Normaal', warning: 'Waarsch.', alarm: 'Alarm' },
  severity: { alarm: 'Alarm', warning: 'Waarschuwing', info: 'Info' },
  crops: { Tomato: 'Tomaat', Cucumber: 'Komkommer', Chrysant: 'Chrysant' },
  metrics: { temperature: 'Temperatuur', humidity: 'Luchtvochtigheid', co2: 'CO₂', light: 'Licht (PAR)', window: 'Raamstand' },
  compartment: 'Afdeling {{number}}',
  compartmentShort: 'C{{number}}',
  day: 'Dag',
  night: 'Nacht',
  today: 'Vandaag',
  yesterday: 'Gisteren',
  duration: { lessThanMinute: '< 1 min', minutes: '{{m}} min', hoursMinutes: '{{h}} u {{mm}} min' },
  weather: { Overcast: 'Bewolkt' },
  language: { label: 'Taal', en: 'English', nl: 'Nederlands', switchTo: 'Taal wijzigen' },
};
export default common;
