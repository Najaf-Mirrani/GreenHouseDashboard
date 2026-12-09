# GreenHouse — build plan

Source of truth: the Claude Design canvas "GrowSense", exported to `./design/` (12 artboards + `canvas.json`).

| Artboard | Size | What it defines |
|---|---|---|
| `Main.dc.html` | 1440 · light | Overview, desktop |
| `OverviewTablet.dc.html` | 1024 · light | Overview, tablet (rail sidebar, 44 px targets) |
| `OverviewDark.dc.html` / `OverviewDarkTablet.dc.html` | 1440 / 1024 · dark | Same markup, `.dark` on root |
| `Compartment.dc.html` | 1440 | Climate control (setpoints), interactive |
| `CompartmentConfirm.dc.html` | 1440 | Confirm dialog open, 2 pending changes |
| `CompartmentTablet.dc.html` | 1024 | Single column, sticky "pending changes" bar |
| `Alarms.dc.html` / `AlarmsEmpty` / `AlarmsLoading` | 1440 | Filterable table + empty + skeleton states |
| `AlarmsTablet.dc.html` | 1024 | 4-column table, meta folded into the Alarm cell |
| `DesignSystem.dc.html` | 1440 | Tokens, type, spacing, components with all states |

All 12 files share **one identical CSS block**, so the token set below is complete.

---

## 1. Design tokens → CSS variables

Defined in `src/styles/tokens.css` on `:root` (light) and `.dark` (dark), mapped in `tailwind.config.ts` so classes read `bg-surface`, `text-text-3`, `border-border-strong`, etc. Names match the design 1:1.

### Colour (semantic, light / dark)

| Group | Tokens |
|---|---|
| Surfaces | `--bg` #F3F5F4 / #0D1311 · `--surface` #FFF / #151C19 · `--surface-2` #F7F9F8 / #1A2420 · `--surface-3` #EBEFED / #232E29 |
| Borders | `--border` #DDE3E0 / #29352F · `--border-strong` #BCC5C0 / #404E47 |
| Text | `--text` #131A16 / #E7EEEA · `--text-2` #3F4A44 / #C2CEC8 · `--text-3` #5B665F / #98A69F |
| Brand | `--brand` #13573D / #4CC38A · `--brand-hover` · `--brand-press` · `--brand-weak` · `--brand-text` · `--on-brand` · `--logo-bg` #1E7A53 |
| Sidebar | `--side-bg` #0C3B29 / #080F0C · `--side-text` · `--side-text-strong` · `--side-hover` · `--side-active` · `--side-border` · `--side-muted` · `--side-ok` |
| Focus | `--focus` #2563EB / #7FB0FF · `--focus-weak` · `--focus-on-dark` |
| Status ×4 | `ok`, `warn`, `alarm`, `info` each with `-bg`, `-border`, `-solid` (alarm also `--on-alarm`) |
| Danger | `--danger` #B42318 · `-hover` · `-press` |
| Disabled | `--disabled-bg` · `--disabled-text` |
| Data viz | `--series-1` #1D5FB8 / #7FB0FF · `--series-target` · `--band` · `--night` |
| Overlay | `--overlay` rgba(12,22,17,.5) / rgba(0,0,0,.6) |

Raw brand palette (documented, used only to derive the above): brand 900 #0C3B29 · 800 #0F4832 · 700 #13573D · 600 #1E7A53 · 500 #2E9A6A · 300 #8ACBA9 · 100 #CFE9DB · 50 #E5F1EB.

### Type — Inter 400/500/600/700, tabular numerals for all values

| Token | Size/line · weight | Used for |
|---|---|---|
| `display` | 48/56 · 600 | live value (design system only) |
| `kpi` | 36/40 · 600 · −0.02em | KPI value |
| `h1` | 28/36 · 700 · −0.015em | page title |
| `h2` | 20/28 · 600 · −0.01em | dialog title |
| `h3` | 16/24 · 600 | card title |
| `stat` | 22/28 · 600 | condition tiles |
| `body` | 14/20 · 400 | default |
| `meta` | 13/18 · 500 | small meta, labels, links |
| `caption` | 12/16 · 400 | captions |
| `overline` | 12/16 · 600 · caps · +0.05em | eyebrow |

### Spacing, radius, elevation, layout
- Spacing: 8 px grid — 4, 8, 12, 16, 24, 32, 40, 48, 64 (Tailwind defaults already match).
- Radius: `sm` 6 (badge) · `md` 8 (button, input) · `lg` 12 (card, dialog) · `full`. Extra: seg 10/7, toast 10.
- Shadow: `sm` cards · `md` sticky bar, menus, slider thumb · `lg` dialog, toast.
- Layout: sidebar 240 px → 88 px rail on tablet · header 65 px (73 px tablet) · page padding 32 / 24 · card gap 24 · KPI gap 16 · touch targets ≥ 44 px on tablet.

---

## 2. Components

### `components/ui` (primitives)
| Component | Variants / states |
|---|---|
| `Button` | `variant`: primary · secondary · ghost · danger; `size`: sm 32 · md 40 · touch 44 · lg 48; `iconOnly`; renders `<a>` via `asChild`-style `href` prop. Hover, active, focus-visible ring (2 px offset), disabled |
| `Badge` | `tone`: ok · warn · alarm · info · neutral · brand · active · solidAlarm; optional icon. `Count` pill |
| `StatusIcon` | ok = circle+check, warn = triangle, alarm = octagon, info = circle+i (status never by colour alone) |
| `Card`, `CardHeader` | 12 px radius, `shadow-sm`, header 16/20 padding, min-h 57 |
| `Input`, `Select`, `Field` | default · focus · error (with message) · disabled; `size` md 40 / lg 44 |
| `NumberStepper` | −/+ buttons, unit suffix, md 40 / lg 48 |
| `Slider` | filled track, 22 px thumb (28 px tablet), focus ring, disabled; always paired with `NumberStepper` |
| `Toggle` | `role="switch"`, on/off/focus/disabled |
| `Tabs` | `variant`: segmented (32 / 44) · underline (44 / 48); roving-tabindex arrow-key nav |
| `SegmentedControl` | toggle-button group (`aria-pressed`), used by compartment switcher |
| `Chip` | filter chip, pressed state, md 36 / lg 44 |
| `Dialog` | modal, focus trap, Esc to close, return focus, `aria-labelledby/-describedby` |
| `Toast` | `role="status"`, dismiss |
| `Skeleton` | shimmer, disabled under `prefers-reduced-motion` |

### `components/dashboard`
| Component | Props |
|---|---|
| `AppShell` | Sidebar + TopBar + `<Outlet>` |
| `Sidebar` | `variant`: expanded · rail (by breakpoint); active route, alarm count, controller status |
| `TopBar` | site, `CompartmentSwitcher`, outside weather, theme toggle, avatar |
| `CompartmentSwitcher` | compartments with status icon; full label desktop, "C1" tablet |
| `KpiCard` | `status`: normal · warning · alarm · loading; label, icon, value, unit, delta, target text, sparkline |
| `Sparkline` | tiny Recharts area + optional dashed limit line |
| `ClimateChart` | Recharts: measured line, dashed target, dead-band area, night `ReferenceArea`, "now" dot + value tag; series toggle (Temperature/Humidity/CO₂/Light); summary stats row; loading & no-data states |
| `AlarmList` / `AlarmRow` | `severity`: alarm · warning · info; `state`: active · acknowledged · resolved; acknowledge action |
| `VentStatusPanel` | screens & vents with progress bars, "Automatic" badge |
| `SetpointRow`, `PendingChanges`, `ConfirmSetpointsDialog`, `TemperatureProfile` | Climate Control |
| `AlarmFilters`, `AlarmTable`, `AlarmSummaryCards` | Alarms |

## 3. Pages & routes
- `/` **Overview** — KPI row (5 desktop; 2-2-2 / 3-3 on tablet), 24 h chart (2/3) + alarms & vents (1/3); tablet stacks chart then a 2-col row.
- `/climate` **Climate Control** — header, underline tabs, current conditions (4-col / 3-col), setpoint rows, pending-changes card (desktop) or sticky bar (tablet), profile chart, history, confirm dialog, success toast.
- `/alarms` **Alarms** — summary cards, search + severity chips + compartment/status selects + clear, table (7 cols desktop / 4 cols tablet), loading skeleton, empty state, footer count.
- Irrigation / Reports / Settings appear in the nav but have no design → see question 3.

## 4. Data & state
- `types/`: `CompartmentId`, `Compartment`, `Reading`, `MetricKey`, `Alarm` (`severity`, `status`), `Setpoints`.
- `data/`: seeded generator for 24 h of 5-minute values per compartment (day/night setpoint curve + noise, ramps at 06–07 h and 17–18 h, PAR solar curve, CO₂ dip when vents open); alarm fixtures from the design.
- `hooks/useLiveClimate(compartmentId)`: appends a reading every 3–5 s (random jitter), recomputes KPIs, deltas and status against limits; pauses when the tab is hidden.
- `hooks/useTheme`: `light | dark`, persisted in `localStorage`, defaults to `prefers-color-scheme`.
- Shared app state (selected compartment, alarm acknowledgements, saved setpoints) in a small React context so acknowledging on Overview updates the Alarms page and nav count.

## 5. Decisions
Confirmed with the designer:
- **Theme toggle**: a 40 px sun/moon ghost icon button in the TopBar, left of the avatar.
- **Mobile (<768 px)**: the sidebar becomes a fixed bottom tab bar (Overview, Climate, Alarms, Reports); compartment switcher scrolls horizontally; cards stack in one column.
- **Irrigation / Reports / Settings**: routed placeholder pages (page header + card saying it isn't part of this prototype).

Defaults:
- Breakpoints: **≥1280 desktop** (240 px sidebar), **768–1279 tablet** (88 px rail, 44 px targets), **<768 mobile**.
- Typed setpoint values outside the range show the design's **error state** ("Max. day temperature is 26.0 °C") instead of silently clamping; the slider and ± buttons stay clamped.
- "Details" buttons go to `/alarms` with that alarm highlighted (no details design exists).
- Climate tabs other than Setpoints show a short "not part of this prototype" panel.
- The design's fictional names (Hoekstra Greenhouses, M. Jansen…) are kept as mock data.
- `git init` in this folder; one commit per build step.
