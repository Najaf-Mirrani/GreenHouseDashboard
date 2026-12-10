import { NavLink } from 'react-router-dom';
import { CircleCheck } from 'lucide-react';
import { AUTOPILOT, SITE } from '@/data/site';
import { AssistantIcon } from '@/components/twin/icons';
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
        <div className="mt-auto flex flex-col items-center gap-1 text-center text-tick text-side-muted">
          <AssistantIcon size={18} className="text-side-ok" />
          <span>
            Autopilot
            <br />
            {AUTOPILOT.on ? 'on' : 'off'}
          </span>
        </div>
      ) : (
        <div className="mt-auto flex flex-col gap-2 rounded-lg border border-side-border bg-white/[0.06] p-3.5">
          <div className="flex items-center gap-2 text-meta font-semibold text-side-strong">
            <AssistantIcon size={16} className="flex-none text-side-ok" />
            Climate autopilot
            <span className="ml-auto text-tick font-bold text-side-ok">{AUTOPILOT.on ? 'ON' : 'OFF'}</span>
          </div>
          <p className="text-caption text-side-muted">
            {AUTOPILOT.adjustmentsToday} automatic adjustments today. Setpoint changes still need your approval.
          </p>
          <div className="flex items-center gap-2 border-t border-side-border pt-2 text-caption text-side-muted">
            <CircleCheck size={16} aria-hidden="true" className="flex-none text-side-ok" />
            <span>
              {online}/{total} controllers online<span className="sr-only">, synced {formatTime(syncedAt)}</span>
            </span>
          </div>
        </div>
      )}
    </nav>
  );
}
