import type en from '../en/twin';

const twin: typeof en = {
  units: { rh: '% RV' },
  reason: {
    metric: { temperature: 'Temperatuur', humidity: 'RV', co2: 'CO₂', light: 'Licht', window: 'Raamstand' },
    above: '{{metric}} boven grens · {{duration}}',
    below: '{{metric}} onder doel · {{duration}}',
    offTarget: '{{metric}} wijkt af',
    allWithinLimits: 'Alle waarden binnen grenzen',
  },
  aria: {
    compartment: 'Afdeling {{number}}, {{crop}}, {{status}}. {{temp}} °C, {{rh}} % RV, {{co2}} ppm CO₂. {{attention}}.',
    marker: '{{severity}} in afdeling {{number}}: {{title}}, {{detail}}. Afdeling kiezen',
  },
  suggestion: {
    humidity: {
      title: 'Breng de RV terug onder {{limit}} %',
      body: 'Verlaag de RV-grens naar {{limit}} % en verhoog de dagtemperatuur naar {{dayTemp}} °C. Verwacht: RV ≈ {{rh}} % binnen 40 min, gasverbruik {{gas}}.',
      action: 'Bekijk in klimaatregeling',
    },
    valve: {
      title: 'Controleer mengklep {{number}}',
      body: 'Railcircuit {{number}} zit 7 °C onder de instelwaarde terwijl de ketel normaal draait. Klep {{number}} meldt 30 %, maar de instelwaarde vraagt 65 %.',
      action: 'Alarm openen',
    },
    none: {
      title: 'Geen actie nodig',
      cucumber: 'De komkommers zitten op doel. De luchtramen sluiten bij zonsondergang om {{time}}.',
      strategy: 'Het klimaat volgt de strategie. Volgende geplande wijziging: overgang van dag- naar nachttemperatuur om 17:00.',
    },
  },
  equipment: { heatBuffer: 'Warmtebuffer', co2Tank: 'CO₂-tank' },
  actuators: { energy: 'Energiescherm', blackout: 'Verduisteringsscherm', lee: 'Luchtramen · lijzijde', wind: 'Luchtramen · loefzijde' },
  state: {
    open: 'open',
    vents: 'Luchtramen {{pct}} %',
    screenClosed: 'Scherm {{pct}} % dicht',
    screenOpen: 'Scherm open',
    blackoutClosed: 'Verduistering {{pct}} % dicht',
    blackoutOpen: 'Verduistering open',
  },
  marker: {
    humidity: 'RV {{value}} %',
    subjectStrip: ' (onder|boven|below|above).*$',
    refLong: 'instelwaarde',
    refShort: 'inst.',
  },
  site: {
    title: 'Digital twin · Site A',
    subtitle: '2D-plattegrond is standaard op tablet. Wissel altijd naar 3D.',
    selectCompartment: 'Afdeling kiezen',
    viewMode: 'Weergave',
    view3d: '3D-twin',
    view2d: '2D-plattegrond',
    layersLabel: 'Lagen in de scène',
    layers: { plants: 'Planten', screens: 'Schermen', heat: 'Verwarming', co2: 'CO₂', sensors: 'Sensoren' },
    legend: { alarmLocation: 'Alarmlocatie', heating: 'Verwarming', co2: 'CO₂', growLight: 'Belichting' },
    camera: { label: 'Camera', zoomOut: 'Uitzoomen', zoomIn: 'Inzoomen', reset: 'Beeld herstellen' },
    listTitle: 'Afdelingen',
    listHint: 'Klik op de twin of een rij',
  },
  plan: {
    label: '2D-plattegrond van Site A',
    target: 'doel {{value}}',
    rh: 'RV',
    co2: 'CO₂',
    vents: 'Ramen',
    screen: 'Scherm',
    corridor: 'Middenpad · verwarmings- en CO₂-leidingen',
  },
  assistant: {
    aria: 'Klimaatassistent voor afdeling {{number}}',
    heading: 'Klimaatassistent · C{{number}}',
    approve: 'Er verandert niets tot je akkoord geeft.',
  },
  tooltip: {
    light: '{{value}} µmol',
    select: 'of klik om te kiezen',
  },
};
export default twin;
