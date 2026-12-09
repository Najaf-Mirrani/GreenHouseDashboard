import { Cloud, Moon, Sun } from 'lucide-react';
import type { CompartmentId, Status } from '@/types';
import { Button } from '@/components/ui/Button';
import { COMPARTMENTS, CURRENT_USER, SITE, WEATHER } from '@/data/site';
import { useTheme } from '@/hooks/useTheme';
import { formatNumber } from '@/lib/format';
import { CompartmentSwitcher } from './CompartmentSwitcher';
import { Logo } from './Logo';

interface TopBarProps {
  selectedId: CompartmentId;
  statuses: Record<CompartmentId, Status>;
  onSelect: (id: CompartmentId) => void;
}

export function TopBar({ selectedId, statuses, onSelect }: TopBarProps) {
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <header className="sticky top-0 z-nav border-b border-border bg-surface">
      <div className="flex min-h-header-touch items-center gap-4 px-4 tablet:px-6 desktop:min-h-header desktop:gap-6 desktop:px-8">
        <span className="flex-none rounded-md bg-side-bg p-1.5 tablet:hidden">
          <Logo withWordmark={false} />
        </span>

        <div className="min-w-0 desktop:flex-none">
          <div className="truncate text-body-lg font-semibold">
            <span className="desktop:hidden">
              {SITE.location} · {SITE.region}
            </span>
            <span className="hidden desktop:inline">
              {SITE.name} · {SITE.location}
            </span>
          </div>
          <div className="truncate text-caption text-text-3">
            <span className="desktop:hidden">{SITE.name}</span>
            <span className="hidden desktop:inline">
              {SITE.region} · {SITE.areaHa} ha · {COMPARTMENTS.length} compartments
            </span>
          </div>
        </div>

        <CompartmentSwitcher
          className="hidden tablet:inline-flex"
          compartments={COMPARTMENTS}
          statuses={statuses}
          value={selectedId}
          onChange={onSelect}
        />

        <div className="ml-auto hidden items-center gap-2 lg:flex desktop:hidden wide:flex wide:gap-2.5" aria-label="Outside conditions" role="group">
          <Cloud size={22} aria-hidden="true" className="flex-none text-text-3" />
          <div>
            <div className="whitespace-nowrap font-semibold tabular">
              {formatNumber(WEATHER.temperature, 1)} °C <span className="font-normal text-text-3">outside</span>
            </div>
            <div className="whitespace-nowrap text-caption text-text-3">
              {WEATHER.summary}
              <span className="hidden wide:inline">
                {' '}
                · {WEATHER.wind} · {WEATHER.radiation}
              </span>
            </div>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2 lg:ml-0 desktop:ml-auto wide:ml-0">
          <Button
            variant="ghost"
            size="md"
            iconOnly
            onClick={toggleTheme}
            aria-label={`Switch to ${nextTheme} theme`}
            className="text-text-2"
          >
            {theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
          </Button>
          <button
            type="button"
            aria-label={`Account menu: ${CURRENT_USER.name}, ${CURRENT_USER.role}`}
            className="h-11 w-11 flex-none cursor-pointer rounded-full border-0 bg-brand-weak text-body font-bold text-brand-text focus-ring desktop:h-10 desktop:w-10"
          >
            {CURRENT_USER.initials}
          </button>
        </div>
      </div>

      {/* Mobile: compartments get their own scrollable row. */}
      <div className="scrollbar-none overflow-x-auto border-t border-border px-4 py-2 tablet:hidden">
        <CompartmentSwitcher compartments={COMPARTMENTS} statuses={statuses} value={selectedId} onChange={onSelect} />
      </div>
    </header>
  );
}
