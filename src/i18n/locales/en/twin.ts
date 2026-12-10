/** Text for the twin area. Keep keys in sync with ../nl/twin.ts (the type check enforces it). */
const twin = {
  units: { rh: '% RH' },
  reason: {
    /** Metric names in the one-line status (shorter where the language allows). */
    metric: { temperature: 'Temperature', humidity: 'Humidity', co2: 'CO₂', light: 'Light (PAR)', window: 'Window opening' },
    above: '{{metric}} above limit · {{duration}}',
    below: '{{metric}} below target · {{duration}}',
    offTarget: '{{metric}} off target',
    allWithinLimits: 'All values within limits',
  },
  aria: {
    compartment: 'Compartment {{number}}, {{crop}}, {{status}}. {{temp}} °C, {{rh}} % humidity, {{co2}} ppm CO₂. {{attention}}.',
    marker: '{{severity}} in Compartment {{number}}: {{title}}, {{detail}}. Select compartment',
  },
  suggestion: {
    humidity: {
      title: 'Bring humidity back under {{limit}} %',
      body: 'Lower the humidity limit to {{limit}} % and raise day temperature to {{dayTemp}} °C. Predicted: RH ≈ {{rh}} % within 40 min, gas use {{gas}}.',
      action: 'Review in climate control',
    },
    valve: {
      title: 'Check mixing valve {{number}}',
      body: 'Rail circuit {{number}} is 7 °C below setpoint while the boiler runs normally. Valve {{number}} reports 30 % but the setpoint asks 65 %.',
      action: 'Open alarm',
    },
    none: {
      title: 'No action needed',
      cucumber: 'Cucumbers are on target. Vents will close as the sun sets at {{time}}.',
      strategy: 'Climate follows the strategy. Next scheduled change: day-to-night temperature ramp at 17:00.',
    },
  },
  equipment: { heatBuffer: 'Heat buffer', co2Tank: 'CO₂ tank' },
  actuators: { energy: 'Energy screen', blackout: 'Blackout screen', lee: 'Vents · leeward', wind: 'Vents · windward' },
  state: {
    open: 'open',
    vents: 'Vents {{pct}} %',
    screenClosed: 'Screen {{pct}} % closed',
    screenOpen: 'Screen open',
    blackoutClosed: 'Blackout {{pct}} % closed',
    blackoutOpen: 'Blackout open',
  },
  marker: {
    humidity: 'Humidity {{value}} %',
    /** Regular expression: removed from an alarm title to leave its subject ("Heating pipe below setpoint" → "Heating pipe"). */
    subjectStrip: ' (below|above).*$',
    /** Shortened in the marker detail: "setpoint 45 °C" → "set 45 °C". */
    refLong: 'setpoint',
    refShort: 'set',
  },
  site: {
    title: 'Digital twin · Site A',
    subtitle: '2D plan is the default on tablet. Switch to 3D at any time.',
    selectCompartment: 'Select compartment',
    viewMode: 'View mode',
    view3d: '3D twin',
    view2d: '2D plan',
    layersLabel: 'Scene layers',
    layers: { plants: 'Plants', screens: 'Screens', heat: 'Heating', co2: 'CO₂', sensors: 'Sensors' },
    legend: { alarmLocation: 'Alarm location', heating: 'Heating', co2: 'CO₂', growLight: 'Grow light' },
    camera: { label: 'Camera', zoomOut: 'Zoom out', zoomIn: 'Zoom in', reset: 'Reset view' },
    listTitle: 'Compartments',
    listHint: 'Click the twin or a row',
  },
  plan: {
    label: '2D plan of Site A',
    target: 'target {{value}}',
    rh: 'RH',
    co2: 'CO₂',
    vents: 'Vents',
    screen: 'Screen',
    corridor: 'Central corridor · heating and CO₂ mains',
  },
  assistant: {
    aria: 'Climate assistant for Compartment {{number}}',
    heading: 'Climate assistant · C{{number}}',
    approve: 'Nothing changes until you approve.',
  },
  tooltip: {
    light: '{{value}} µmol',
    select: 'or click to select',
  },
};
export default twin;
