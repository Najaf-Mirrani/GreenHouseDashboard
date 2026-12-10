# GreenHouse

**Greenhouse climate control dashboard for professional growers.** Live sensor data, setpoint control and alarm handling for a four-compartment glasshouse, built as a production-style React front end.

> UI designed with Claude Design, developed by Najaf Ali.

**Live demo:** _coming soon_ (`https://greenhouse-dashboard.vercel.app`, placeholder)

![Overview, desktop](docs/screenshots/overview-desktop.png)

## Why

A head grower checks the climate many times a day, often on a tablet in the greenhouse. They need to see at a glance whether anything is wrong, understand why, and change a setpoint without risking a mistake on a live crop. The design and this implementation focus on that:

- **Status is never colour alone.** Every state has an icon shape and a word (Normal, Warning, Alarm), and passes WCAG AA in light and dark.
- **Nothing reaches the climate computer by accident.** Setpoint changes are validated as you type, collected as pending changes, and applied only after a review dialog.
- **See where, not just what.** The digital twin puts every alarm on the sensor or valve it comes from, and previews what a setpoint change will do before it is applied.
- **Touch first below 1280 px.** Controls grow to 44–48 px and the layout moves to a rail sidebar (tablet) or a bottom tab bar (phone).

## Pages

| Overview | Climate Control | Alarms |
| --- | --- | --- |
| ![Overview](docs/screenshots/overview-tablet.png) | ![Climate Control](docs/screenshots/climate-desktop.png) | ![Alarms](docs/screenshots/alarms-desktop.png) |

- **Overview** is built around a **digital twin** of the site: an isometric 3D view of the four compartments (with a 2D plan as the default on tablets and with reduced motion), status glows, alarm markers pinned to the exact sensor or valve, hover tooltips, scene layers, zoom, and a day/night scene that follows the site clock. Beside it are a compartment list and a climate assistant that suggests a fix. Below it are five KPI cards with 24 h sparklines, the 24 h climate chart (measured vs target, dead band, night shading, crosshair tooltip and a screen-reader data table) and the active alarms with Acknowledge and Show in twin.
- **Climate Control** shows a zoomed live twin of one compartment. As you move a setpoint, the twin previews its predicted effect on the vents, energy screen and pipe rail, together with humidity in 40 minutes and gas use. Validation covers range, step and night-above-day. Changes are collected as pending changes and applied only after a confirmation dialog that repeats the predicted effect. The assistant's suggestion opens here prefilled (`/climate?compartment=c2&suggestion=humidity`).
- **Alarms** shows summary figures above the alarm log. You can filter by search (including the location), severity, compartment, status and time range. Filters live in the URL, so a filtered view can be shared. Selecting an alarm shows where it is on a small 3D site map or 2D plan, with its details, Acknowledge and Open in twin. The page also has loading and empty states, CSV export, and `?alarm=` deep links.
- **Dark mode** follows the system setting and can be toggled in the top bar. Each mode has its own token values, not an automatic inversion.

<p>
  <img src="docs/screenshots/overview-dark.png" alt="Overview in dark mode" width="62%">
  <img src="docs/screenshots/overview-mobile.png" alt="Overview on a phone" width="18%">
  <img src="docs/screenshots/alarms-mobile.png" alt="Alarms on a phone in dark mode" width="18%">
</p>

The live data is simulated. A seeded noise model produces realistic, repeatable climate curves per compartment, with a humidity alarm in C2, a CO₂ warning and a heating-pipe problem in C4. New readings arrive every 3–5 s, as a polling controller would send them. The simulated site clock starts at 14:32, so the first screen matches the design.

## Digital twin: 3D and 2D

The V2 design turns the dashboard around a digital twin of the site. Every view of it is live: colours, values and markers follow the simulated climate feed.

### Site twin on the Overview

| 3D twin | 2D plan |
| --- | --- |
| ![3D twin of the site](docs/screenshots/twin-3d.png) | ![2D plan of the site](docs/screenshots/twin-2d.png) |

- **3D twin:** an isometric view of the four compartments with their crops (tomato on high wire, cucumber, chrysanthemum beds), roof vents, energy screens, heating pipes, CO₂ lines, sensors, the heat buffer and the CO₂ tank.
  - Each compartment glows in its status colour. The alarm glow pulses unless reduced motion is on.
  - Alarm markers sit on the exact sensor or valve and show what is wrong and for how long.
  - Hovering or focusing a compartment lifts it and shows a tooltip with its readings, vents and screen. Clicking selects it, and the KPIs and chart below follow the selection.
  - Scene layers (plants, screens, heating, CO₂, sensors) can be switched off, and the camera can zoom in, zoom out and reset.
  - The scene follows the site clock: before sunrise (08:41) and after sunset (16:29) it switches to a night scene with grow lights and lit roofs.
- **2D plan:** the same site as a floor plan, with the two rows of compartments either side of the central corridor and the heat buffer and CO₂ tank in the corridor. Each tile shows temperature against target, humidity, CO₂, vents and screen, plus a pin where the alarm is. The view controls, the tiles and the legend each have their own row, so nothing covers a tile. Tablets start in the 2D plan, as does anyone with reduced motion; the choice is remembered.
- **Compartment list and climate assistant:** the list mirrors the twin (hover in one highlights the other). The assistant suggests a fix for the selected compartment, such as lowering the humidity limit in C2, and opens Climate Control with that change filled in. Nothing changes until you approve it.

### Compartment twin on Climate Control

| Preview of pending changes | Confirmation with the predicted effect |
| --- | --- |
| ![Compartment twin previewing setpoint changes](docs/screenshots/climate-preview.png) | ![Confirm dialog with the predicted effect](docs/screenshots/climate-confirm.png) |

A zoomed twin of one compartment shows its sensor boxes, vents, energy screen, pipe rail and CO₂ readings as labelled hotspots. When you move a setpoint, it switches to **Preview changes**: the roof vents open, the energy screen pulls back and the pipe rail warms in the scene. Changed hotspots turn blue and read "18 % → 26 %". Below the scene, four cells give the predicted vents, pipe temperature, humidity in 40 minutes and gas use. The rule-of-thumb model is in `predictEffect` (`src/data/twin.ts`) and is unit-tested against the design's numbers. The confirmation dialog repeats the prediction before anything is sent.

### Location map on Alarms

| 3D site map | 2D plan |
| --- | --- |
| <img src="docs/screenshots/alarms-location-3d.png" alt="Alarm location on the 3D site map" width="300"> | <img src="docs/screenshots/alarms-location-2d.png" alt="Alarm location on the 2D plan" width="300"> |

Selecting an alarm in the log moves a marker to where it is on a small 3D site map or a 2D plan, next to its details, Acknowledge and **Open in twin**, which jumps to that compartment on the Overview.

## Recent changes

- **2D plan layout:** the legend no longer covers the bottom tiles. The plan now flows in the card with its own rows for the view controls, the tiles and the legend. The tiles have more room, and the heat buffer and CO₂ tank moved into the corridor row.
- **Calmer spacing:** more space between page sections on desktop.
- **Twin tooltips:** hover tooltips in the 3D twin open above the legend and the view controls instead of behind them.
- **Page height:** the page no longer scrolls past its content (a hidden chart table was adding extra height).
- **Confirm dialog:** 600 px wide, with the predicted effect in a 2×2 grid so values don't wrap.
- **Top bar:** the search box shrinks before the site name is cut off.
- **English and Dutch:** a language switch in the top bar translates the whole app, including the twin and the alarm data.

## Languages: English and Dutch

The whole app can be switched between English and Dutch from the **EN / NL** button in the top bar: navigation, every page, the 3D and 2D twin labels and tooltips, the climate assistant, validation messages, alarm titles and sensor locations, screen-reader text and document titles.

| Overview in Dutch | Climate Control in Dutch |
| --- | --- |
| ![Overview in Dutch](docs/screenshots/overview-nl.png) | ![Climate Control in Dutch](docs/screenshots/climate-nl.png) |

- **Choice:** the saved choice is used first, then the browser language, then English. `<html lang>` follows the language, and browser auto-translate is turned off so it can't rewrite the React-managed text.
- **Formatting:** numbers, dates, times and durations go through `lib/format.ts`, which follows the language. In Dutch that means a decimal comma ("21,5 °C"), "Vandaag 14:20", "do 10 dec" and "1 u 05 min". Number fields accept "21,5" when typed.
- **Data stays language-neutral:** crop names, metric keys and alarm ids are identifiers, translated only for display. Alarm text is looked up by alarm id (`alarms:items.A-2481.title`) and falls back to the English data. Setpoint history is stored as numbers, so it is shown in whichever language is active.
- **Type-safe keys:** text lives in `src/i18n/locales/{en,nl}/` in one namespace per area (common, shell, overview, twin, climate, alarms). Each Dutch file is typed against its English one, so a missing translation fails the type check.
- **Switching keeps your work:** a language change rebuilds the pages, but saved setpoints and acknowledged alarms are kept.
- **Terminology:** Dutch uses greenhouse terms growers know: afdeling, instelwaarde, RV, luchtramen, energiescherm, buisrail, meetbox. Where a Dutch word doesn't fit a narrow badge, a short form is shown ("Waarsch.") with the full word for screen readers.

The Dutch text is a careful first draft. A native speaker should review it before production use. The internal design-system page (`/ui`) stays in English.

## Tech stack

- **React 18 + TypeScript** (strict, `noUncheckedIndexedAccess`, no `any`)
- **Vite** for dev and build, with page routes lazy-loaded so the chart library ships only with the Overview
- **Tailwind CSS** with every design token as a CSS variable (light + dark)
- **React Router** (data router, lazy routes, URL state for filters)
- **Recharts** for the climate chart; hand-drawn SVG for sparklines and the profile preview
- **i18next + react-i18next** for English and Dutch, with type-checked keys
- **lucide-react** icons
- **Vitest + React Testing Library** (38 tests)
- **ESLint** with typescript-eslint (strict), jsx-a11y, react-hooks

No UI kit: the primitives in `src/components/ui` are built for this design.

## Project structure

```
src/
  components/
    ui/          Button, Badge, Card, Input, Select, NumberStepper, Slider, Toggle, Tabs, Dialog, Toast, …
    dashboard/   AppShell, Sidebar, TopBar, KpiCard, ClimateChart, AlarmList, AlarmRow
    twin/        SiteTwin, PlanView, CompartmentTwin, CompartmentList, ClimateAssistantCard, AlarmMarker,
                 SceneSvg (renders the generated scenes in twin/scenes/)
    climate/     ConditionsCard, SetpointRow, PendingChanges, ConfirmSetpointsDialog
    alarms/      AlarmSummaryCards, AlarmFiltersBar, AlarmTable (+ phone card list, skeleton), LocationCard
  pages/         Overview, ClimateControl, Alarms, placeholders, UiKit (/ui)
  data/          Mock generator and pure domain logic: climate model, KPIs, chart series,
                 setpoint validation, psychrometrics, alarm filters, twin status and
                 the setpoint preview model (all unit-tested)
  hooks/         useLiveClimate, useTheme, useSetpointDraft, useGreenhouse, useSiteTwin,
                 useTwinView, useMediaQuery, useElementWidth
  state/         Reducer + context for setpoints, alarms and the selected compartment
  i18n/          i18next setup, label helpers, locales/en and locales/nl (one file per namespace)
  styles/        tokens.css (design, scene and motion tokens), twin.css (scene materials), index.css
  lib/           Formatting, site clock, seeded noise
  types/         Domain types
scripts/
  extract-twin.mjs  Turns the isometric SVG scenes in the design files into compact scene data
design/            The Claude Design artboards: V1 pages and the V2 digital-twin pages
                   (V2Overview, V2OverviewTablet, V2OverviewDark, V2Climate, V2ClimateConfirm,
                   V2ClimateTablet, V2Alarms, V2AlarmsTablet, V2DesignSystem)
```

Rules followed throughout:
- `data/` is pure TypeScript with no React, so the logic is testable on its own.
- Components get typed props, and variants come in as props (`<KpiCard status="normal" | "warning" | "alarm" | "loading">`).
- Pages compose the components and own the state.

Every UI primitive and its states can be viewed at **`/ui`**.

### How the twin is built

The twin is drawn as SVG, not WebGL. The design files contain the isometric scenes as precomputed SVG, so `scripts/extract-twin.mjs` lifts them out into compact node trees (`src/components/twin/scenes/`). The parts that change at runtime, such as status glows, crop colours, vent angles and the energy-screen position, are `{{placeholders}}` that `SceneSvg` fills in. Static parts are rendered once and cached. This keeps the scenes pixel-accurate to the design, about 13 kB gzipped each, accessible (labels and markers are real buttons), and printable. Run `node scripts/extract-twin.mjs` after the design files change.

## From design tokens to code

The design's tokens live in one file, `src/styles/tokens.css`, as CSS variables on `:root` (light) and `.dark` (dark):

```css
:root { --surface: #ffffff; --brand-text: #13573d; --alarm-solid: #d92d20; --series-1: #1d5fb8; }
.dark { --surface: #151c19; --brand-text: #72d6a5; --alarm-solid: #ff6b5f; --series-1: #7fb0ff; }
```

`tailwind.config.ts` only maps names to those variables, so a utility class always means the token, never a hard-coded colour:

```ts
const v = (name: string) => `var(--${name})`;
colors: { surface: { DEFAULT: v('surface'), 2: v('surface-2') }, brand: { text: v('brand-text') }, … }
```

| Design | Code |
| --- | --- |
| Colour tokens (surface, text, brand, ok/warn/alarm/info, series, sidebar) | `bg-surface`, `text-text-3`, `border-alarm-border`, `text-brand-text`, … |
| Type scale (caption 12 → display 48) | `text-caption`, `text-meta`, `text-body`, `text-h1`, `text-kpi`, … (size + line height) |
| Radius, shadows | `rounded-sm/md/lg`, `rounded-seg`, `shadow-sm/md/lg` |
| Breakpoints (1440 desktop, 1024 tablet artboards) | `tablet` 768, `lg` 1024, `desktop` 1280, `wide` 1440 |
| Focus ring | `focus-ring`, `focus-ring-inset`, `focus-within-field` component classes |
| Scene tokens (glass, roof, leaves, pipes, CO₂, screens, sky, LEDs) | `--sc-*` variables used by the `.s-*` scene classes in `twin.css`, with their own dark values |
| Motion tokens (instant → scene, pulse; standard/enter/exit/pop easing) | `--motion-*` and `--ease-*`, set to 0 ms under `prefers-reduced-motion` |

Charts use the same variables directly (`stroke="var(--series-1)"`), so they switch theme with the rest of the page without re-rendering. Dark mode is a class on `<html>`, set before first paint from the saved choice or `prefers-color-scheme`.

## Accessibility

- Semantic structure: landmarks, a skip link, one `h1` per page, and named regions for cards.
- Keyboard support:
  - Tabs use arrow keys, Home and End.
  - The dialog traps focus, closes on Escape, makes the background inert and returns focus.
  - After an action removes its button (acknowledge, apply), focus moves somewhere sensible.
- Form fields have labels, and errors are linked with `aria-describedby` and `aria-invalid`.
- Status changes are announced through polite live regions.
- The chart has a hidden data table and a summary, and the sparklines are decorative.
- The twin is never the only way in: every compartment in the scene is a labelled button that you can reach with Tab, the same data is in the compartment list and the 2D plan, and each scene has a text description.
- Status in the twin uses icon shapes and words as well as colour, in the glows, labels, markers and tooltips.
- `prefers-reduced-motion` is respected: the 2D plan becomes the default, and the drift, pulses and scene transitions stop.

## Running locally

Requires Node 20.19+ or 22.12+ (Vite 8).

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest + Testing Library
npm run lint       # ESLint
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

## What I'd do next

- **Real-time data over WebSockets:** replace the simulated feed (`useLiveClimate`) with a socket subscription per compartment, with reconnect/backoff and a stale-data state. The hook's interface (`connected`, `updatedAt`, readings) stays the same.
- **Auth and roles:** sign-in plus role-based permissions. A viewer only sees data, a grower can change setpoints, and an admin manages compartments. The server must confirm and audit every setpoint change.
- **More languages:** German and Spanish are natural next steps (adding a language is one folder of namespace files), and a native-speaker review of the Dutch drafts.
- **More of the product:** detailed heating, ventilation, screen and CO₂ settings, plus Irrigation and Reports, are not built yet. A warning before leaving with unsaved setpoint changes is also still missing.
- **A twin from real geometry:** the scenes are fixed isometric drawings from the design. For other sites, generate them from the greenhouse layout, or move to WebGL (React Three Fiber) for a free camera, while keeping the 2D plan as the accessible view.
- **Testing:** add Playwright end-to-end tests and visual regression tests against the design artboards.
