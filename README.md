# GreenHouse

**Greenhouse climate control dashboard for professional growers.** Live sensor data, setpoint control and alarm handling for a four-compartment glasshouse, built as a production-style React front end.

> UI designed with Claude Design, developed by Najaf Ali.

**Live demo:** _coming soon_ (`https://greenhouse-dashboard.vercel.app`, placeholder)

![Overview, desktop](docs/screenshots/overview-desktop.png)

## Why

A head grower checks the climate many times a day, often on a tablet in the greenhouse. They need to see at a glance whether anything is wrong, understand why, and change a setpoint without risking a mistake on a live crop. The design and this implementation focus on that:

- **Status is never colour alone.** Every state has an icon shape and a word (Normal, Warning, Alarm), and passes WCAG AA in light and dark.
- **Nothing reaches the climate computer by accident.** Setpoint changes are validated as you type, collected as pending changes, and applied only after a review dialog.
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

## Tech stack

- **React 18 + TypeScript** (strict, `noUncheckedIndexedAccess`, no `any`)
- **Vite** for dev and build, with page routes lazy-loaded so the chart library ships only with the Overview
- **Tailwind CSS** with every design token as a CSS variable (light + dark)
- **React Router** (data router, lazy routes, URL state for filters)
- **Recharts** for the climate chart; hand-drawn SVG for sparklines and the profile preview
- **lucide-react** icons
- **Vitest + React Testing Library** (25 tests)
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
  hooks/         useLiveClimate, useTheme, useSetpointDraft, useGreenhouse, useElementWidth
  state/         Reducer + context for setpoints, alarms and the selected compartment
  styles/        tokens.css (design, scene and motion tokens), twin.css (scene materials), index.css
scripts/
  extract-twin.mjs  Turns the isometric SVG scenes in the design files into compact scene data
  lib/           Formatting, site clock, seeded noise
  types/         Domain types
```

Rules followed throughout:
- `data/` is pure TypeScript with no React, so the logic is testable on its own.
- Components get typed props, and variants come in as props (`<KpiCard status="normal" | "warning" | "alarm" | "loading">`).
- Pages compose the components and own the state.

Every UI primitive and its states can be viewed at **`/ui`**.

### The digital twin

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
- `prefers-reduced-motion` is respected.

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
- **i18n:** most growers using this kind of software work in Dutch, so the app should be translated. Number and unit formatting already goes through one module (`lib/format.ts`), which makes it a natural place to plug in a locale.
- **More of the product:** the Heating, Ventilation, Screens and CO₂ tabs, plus Irrigation and Reports, are placeholders. A warning before leaving with unsaved setpoint changes is also still missing.
- **Testing:** add Playwright end-to-end tests and visual regression tests against the design artboards.
