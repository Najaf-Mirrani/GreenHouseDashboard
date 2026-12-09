import { useMemo } from 'react';
import { Outlet } from 'react-router-dom';
import type { CompartmentId, Status } from '@/types';
import { COMPARTMENTS } from '@/data/site';
import { compartmentStatus } from '@/data/kpis';
import { useClimate, useGreenhouse } from '@/hooks/useGreenhouse';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

/** Sidebar (expanded ≥1280, rail ≥768, bottom bar below) + top bar + routed page. */
export function AppShell() {
  const { selectedId, selectCompartment, setpoints, alarms } = useGreenhouse();
  const climate = useClimate();

  const statuses = useMemo(
    () =>
      Object.fromEntries(
        COMPARTMENTS.map((c) => [c.id, compartmentStatus(c.id, climate.compartments[c.id], setpoints[c.id])]),
      ) as Record<CompartmentId, Status>,
    [climate, setpoints],
  );
  const activeAlarmCount = alarms.filter((a) => a.status === 'active').length;

  return (
    <div className="flex min-h-screen bg-bg">
      <a
        href="#main"
        className="sr-only z-toast rounded-md bg-surface px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus-ring"
      >
        Skip to content
      </a>
      <Sidebar variant="expanded" className="hidden desktop:flex" activeAlarmCount={activeAlarmCount} syncedAt={climate.updatedAt} />
      <Sidebar variant="rail" className="hidden tablet:flex desktop:hidden" activeAlarmCount={activeAlarmCount} syncedAt={climate.updatedAt} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar selectedId={selectedId} statuses={statuses} onSelect={selectCompartment} />
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col gap-6 p-4 pb-24 outline-none tablet:p-6 desktop:p-8">
          <Outlet />
        </main>
      </div>

      <MobileNav className="tablet:hidden" activeAlarmCount={activeAlarmCount} />
    </div>
  );
}
