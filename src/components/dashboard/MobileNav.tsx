import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { NAV_ITEMS } from './navigation';

interface MobileNavProps {
  activeAlarmCount: number;
  className?: string;
}

/** Bottom tab bar below 768 px (not in the design; extrapolated from the tablet rail). */
export function MobileNav({ activeAlarmCount, className }: MobileNavProps) {
  const { t } = useTranslation('shell');
  return (
    <nav
      aria-label={t('nav.label')}
      className={cn(
        'fixed inset-x-0 bottom-0 z-nav border-t border-side-border bg-side-bg pb-[env(safe-area-inset-bottom)]',
        className,
      )}
    >
      <ul className="m-0 grid list-none grid-cols-4 p-1">
        {NAV_ITEMS.filter((i) => i.mobile).map(({ to, id, icon: Icon, showsAlarmCount }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={cn(
                'relative flex h-14 flex-col items-center justify-center gap-1 rounded-md text-caption font-medium text-side-text no-underline focus-ring-dark',
                'aria-[current=page]:bg-side-active aria-[current=page]:font-semibold aria-[current=page]:text-side-strong',
              )}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{t(`nav.${id}`)}</span>
              {showsAlarmCount && activeAlarmCount > 0 && (
                <span className="absolute right-[calc(50%-22px)] top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-alarm-solid px-1.5 text-caption font-bold text-alarm-on">
                  {activeAlarmCount}
                  <span className="sr-only"> {t('nav.activeAlarms', { count: activeAlarmCount })}</span>
                </span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
