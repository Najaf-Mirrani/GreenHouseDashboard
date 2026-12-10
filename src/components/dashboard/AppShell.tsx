import { useTranslation } from 'react-i18next';
import { Outlet } from 'react-router-dom';
import { useClimate, useGreenhouse } from '@/hooks/useGreenhouse';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

/** Sidebar (expanded ≥1280, rail ≥768, bottom bar below) + top bar + routed page. */
export function AppShell() {
  const { t } = useTranslation('shell');
  const { selectCompartment, alarms } = useGreenhouse();
  const climate = useClimate();
  const activeAlarmCount = alarms.filter((a) => a.status === 'active').length;

  return (
    <div className="flex min-h-screen bg-bg">
      <a
        href="#main"
        className="sr-only z-toast rounded-md bg-surface px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus-ring"
      >
        {t('skipToContent')}
      </a>
      <Sidebar variant="expanded" className="hidden desktop:flex" activeAlarmCount={activeAlarmCount} syncedAt={climate.updatedAt} />
      <Sidebar variant="rail" className="hidden tablet:flex desktop:hidden" activeAlarmCount={activeAlarmCount} syncedAt={climate.updatedAt} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar time={climate.updatedAt} onSelectCompartment={selectCompartment} />
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col gap-6 p-4 pb-24 outline-none tablet:p-6 desktop:gap-8 desktop:p-8">
          <Outlet />
        </main>
      </div>

      <MobileNav className="tablet:hidden" activeAlarmCount={activeAlarmCount} />
    </div>
  );
}
