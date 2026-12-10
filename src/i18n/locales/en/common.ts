/** Shared words used across pages. Other namespaces hold page-specific text. */
const common = {
  appName: 'GreenHouse',
  status: { normal: 'Normal', warning: 'Warning', alarm: 'Alarm' },
  /** Short forms for narrow badges; same as `status` where the word already fits. */
  statusShort: { normal: 'Normal', warning: 'Warning', alarm: 'Alarm' },
  severity: { alarm: 'Alarm', warning: 'Warning', info: 'Info' },
  crops: { Tomato: 'Tomato', Cucumber: 'Cucumber', Chrysant: 'Chrysant' },
  metrics: { temperature: 'Temperature', humidity: 'Humidity', co2: 'CO₂', light: 'Light (PAR)', window: 'Window opening' },
  compartment: 'Compartment {{number}}',
  compartmentShort: 'C{{number}}',
  day: 'Day',
  night: 'Night',
  today: 'Today',
  yesterday: 'Yesterday',
  duration: { lessThanMinute: '< 1 min', minutes: '{{m}} min', hoursMinutes: '{{h}} h {{mm}} min' },
  weather: { Overcast: 'Overcast' },
  language: { label: 'Language', en: 'English', nl: 'Nederlands', switchTo: 'Switch language' },
};
export default common;
