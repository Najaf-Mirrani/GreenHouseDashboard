import { NavLink } from 'react-router-dom';
import { CircleCheck } from 'lucide-react';
import { SITE } from '@/data/site';
import { formatTime } from '@/lib/format';
import { cn } from '@/lib/cn';
import { Logo } from './Logo';
import { NAV_ITEMS } from './navigation';

export interface SidebarProps {
  /** `expanded` (240 px, desktop) or `rail` (88 px, tablet). */
  variant: 'expanded' | 'rail';
  activeAlarmCount: number;
  syncedAt: number;
  className?: string;
}

const itemBase =
  'relative flex items-center rounded-md text-side-text no-underline font-medium transition-colors focus-ring-dark ' +
  'hover:bg-side-hover hover:text-side-strong aria-[current=page]:bg-side-active aria-[current=page]:text-side-strong aria-[current=page]:font-semibold';

const countBadge =
  'inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-alarm-solid px-1.5 text-caption font-bold text-alarm-on';

export function Sidebar({ variant, activeAlarmCount, syncedAt, className }: SidebarProps) {
  const rail = variant === 'rail';
  const { controllersOnline: online, controllersTotal: total } = SITE;

  return (
    <nav
      aria-label="Main"
      className={cn(
        'sticky top-0 h-screen flex-none flex-col overflow-y-auto bg-side-bg',
        rail ? 'w-rail items-center gap-5 px-2 pb-5 pt-4' : 'w-sidebar gap-7 px-3 pb-5 pt-4',
        className,
      )}
    >
      <div className={cn('flex h-10 items-center', !rail && 'px-2.5')}>
        <Logo withWordmark={!rail} />
      </div>

      <ul className={cn('m-0 flex list-none flex-col gap-1 p-0', rail && 'items-center')}>
        {NAV_ITEMS.map(({ to, label, icon: Icon, showsAlarmCount }) => {
          const count = showsAlarmCount && activeAlarmCount > 0 ? activeAlarmCount : 0;
          return (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={cn(
                  itemBase,
                  rail ? 'h-16 w-[72px] flex-col justify-center gap-1 text-caption' : 'h-11 gap-3 px-3 text-body',
                )}
              >
                <Icon size={18} strokeWidth={2} aria-hidden="true" className="flex-none" />
                <span>{label}</span>
                {count > 0 && (
                  <span className={cn(countBadge, rail ? 'absolute right-2.5 top-1.5' : 'ml-auto')}>
                    {count}
                    <span className="sr-only"> active alarms</span>
                  </span>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>

      {rail ? (
        <div className="mt-auto flex flex-col items-center gap-0.5 text-center text-tick text-side-muted">
          <CircleCheck size={16} aria-hidden="true" className="text-side-ok" />
          <span>
            {online}/{total}
            <br />
            online
          </span>
        </div>
      ) : (
        <div className="mt-auto flex flex-col gap-1 rounded-toast border border-side-border p-3">
          <div className="flex items-center gap-2 text-meta font-semibold text-side-strong">
            <CircleCheck size={16} aria-hidden="true" className="flex-none text-side-ok" />
            {online === total ? 'All controllers online' : `${total - online} controllers offline`}
          </div>
          <div className="text-caption text-side-muted">
            {online} of {total} · synced <span className="tabular">{formatTime(syncedAt)}</span>
          </div>
        </div>
      )}
    </nav>
  );
}
