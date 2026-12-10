import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronDown, Cloud, Moon, Search, Sun, X } from 'lucide-react';
import type { CompartmentId } from '@/types';
import { Button } from '@/components/ui/Button';
import { COMPARTMENTS, CURRENT_USER, SITE, SUN, WEATHER } from '@/data/site';
import { isNight } from '@/data/twin';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useTheme } from '@/hooks/useTheme';
import { cropName, lookup } from '@/i18n/labels';
import { formatClock, formatNumber } from '@/lib/format';
import { Logo } from './Logo';

interface TopBarProps {
  /** Site clock. */
  time: number;
  onSelectCompartment: (id: CompartmentId) => void;
}

/**
 * "c2", "C2", "2", "compartment 2", "afdeling 2", "cucumber", "komkommer" → compartment id.
 * English words always match; crop names also match in the current language.
 */
function matchCompartment(query: string): CompartmentId | null {
  const q = query.trim().toLowerCase();
  const n = /^(?:c|compartment\s*|afdeling\s*)?([1-9])$/.exec(q)?.[1];
  const byNumber = n ? COMPARTMENTS.find((c) => String(c.number) === n) : undefined;
  if (byNumber) return byNumber.id;
  const byCrop = COMPARTMENTS.filter((c) => c.crop.toLowerCase() === q || cropName(c.crop).toLowerCase() === q);
  return byCrop.length === 1 && byCrop[0] ? byCrop[0].id : null;
}

/** One site in this demo; the menu shows it as the current one. */
function SiteSwitcher() {
  const { t } = useTranslation('shell');
  const [open, setOpen] = useState(false);
  const summary = t('site.summary', { region: SITE.region, area: formatNumber(SITE.areaHa, 1), count: COMPARTMENTS.length });
  const menuId = useId();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative flex min-w-0 desktop:flex-none">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={t('site.switchLabel', { name: SITE.name, location: SITE.location })}
        onClick={() => setOpen((o) => !o)}
        className="flex h-12 min-w-0 cursor-pointer items-center gap-2 rounded-md border-0 bg-transparent px-2 text-left text-text transition-colors hover:bg-brand-weak focus-ring desktop:h-11"
      >
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-body-lg font-semibold">
            <span className="desktop:hidden">
              {SITE.location} · {SITE.region}
            </span>
            <span className="hidden desktop:inline">
              {SITE.name} · {SITE.location}
            </span>
          </span>
          <span className="truncate text-caption font-medium text-text-3">
            <span className="desktop:hidden">{SITE.name}</span>
            <span className="hidden desktop:inline">{summary}</span>
          </span>
        </span>
        <ChevronDown size={18} aria-hidden="true" className="flex-none text-text-2" />
      </button>
      {open && (
        <div id={menuId} className="absolute left-0 top-full z-overlay mt-1 w-72 rounded-lg border border-border bg-surface p-1.5 shadow-lg">
          <div className="flex items-center gap-2 rounded-md bg-brand-weak px-3 py-2">
            <div className="min-w-0 flex-1">
              <div className="font-semibold">
                {SITE.name} · {SITE.location}
              </div>
              <div className="text-caption text-text-3">{summary}</div>
            </div>
            <Check size={16} aria-label={t('site.current')} className="flex-none text-brand-text" />
          </div>
          <p className="px-3 pb-1 pt-2 text-caption text-text-3">{t('site.otherSites')}</p>
        </div>
      )}
    </div>
  );
}

/** "SW 18 km/h" → "ZW 18 km/h": only the compass direction is translated. */
function windText(wind: string) {
  const [direction = '', ...rest] = wind.split(' ');
  return [lookup(`shell:compass.${direction}`, direction), ...rest].join(' ');
}

const ROLE_KEYS = { 'head grower': 'headGrower' } as const;

export function TopBar({ time, onSelectCompartment }: TopBarProps) {
  const { t } = useTranslation(['shell', 'common']);
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const desktop = useMediaQuery('(min-width: 1280px)');
  const night = isNight(time);
  const clock = formatClock(time);

  // ⌘K / Ctrl+K focuses search from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    const compartment = matchCompartment(q);
    if (compartment) {
      onSelectCompartment(compartment);
      navigate('/');
    } else {
      navigate(`/alarms?q=${encodeURIComponent(q)}`);
    }
    setQuery('');
    setSearchOpen(false);
    inputRef.current?.blur();
  };

  const searchField = (
    <form role="search" onSubmit={submit} className="w-full">
      <label htmlFor="global-search" className="sr-only">
        {t('topBar.search')}
      </label>
      <div className="flex h-11 items-center gap-2 rounded-md border border-border-strong bg-surface px-3 text-text focus-within-field desktop:h-10">
        <Search size={16} aria-hidden="true" className="flex-none text-text-3" />
        <input
          ref={inputRef}
          id="global-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && setSearchOpen(false)}
          placeholder={t('topBar.search')}
          className="min-w-0 flex-1 border-0 bg-transparent text-body outline-none placeholder:text-text-3"
        />
        <kbd className="hidden h-5 flex-none items-center rounded-xs border border-border-strong bg-surface-2 px-1.5 font-sans text-[11px] font-semibold text-text-3 desktop:inline-flex">
          ⌘K
        </kbd>
      </div>
    </form>
  );

  return (
    <header className="sticky top-0 z-nav border-b border-border bg-surface">
      <div className="relative flex min-h-header-touch items-center gap-3 px-4 tablet:px-6 desktop:min-h-header desktop:gap-4 desktop:px-8">
        <span className="flex-none rounded-md bg-side-bg p-1.5 tablet:hidden">
          <Logo withWordmark={false} />
        </span>

        <SiteSwitcher />

        {desktop && <div className="ml-2 w-[340px] min-w-[200px]">{searchField}</div>}

        <Button
          variant="secondary"
          size="touch"
          iconOnly
          className="ml-auto desktop:hidden"
          aria-label={t('topBar.searchToggle')}
          aria-expanded={searchOpen}
          onClick={() => {
            setSearchOpen((o) => !o);
            requestAnimationFrame(() => inputRef.current?.focus());
          }}
        >
          {searchOpen ? <X size={18} aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
        </Button>

        <span className="hidden h-8 flex-none items-center gap-1 whitespace-nowrap rounded-sm border border-border bg-surface-2 px-2.5 text-caption font-semibold text-text-2 sm:inline-flex desktop:ml-auto desktop:h-7">
          {night ? <Moon size={14} aria-hidden="true" /> : <Sun size={14} aria-hidden="true" />}
          <span className="tabular">{clock}</span> · {night ? t('common:night') : t('common:day')}
          <span className="hidden wide:inline">
            {' '}
            · {night ? t('topBar.sunrise', { time: SUN.riseText }) : t('topBar.sunset', { time: SUN.setText })}
          </span>
        </span>

        <div className="hidden items-center gap-2 sm:flex desktop:gap-2.5" role="group" aria-label={t('topBar.outsideConditions')}>
          <Cloud size={22} aria-hidden="true" className="flex-none text-text-3" />
          <div>
            <div className="whitespace-nowrap font-semibold tabular">
              {formatNumber(WEATHER.temperature, 1)} °C <span className="hidden font-normal text-text-3 desktop:inline">{t('topBar.outside')}</span>
            </div>
            <div className="hidden whitespace-nowrap text-caption text-text-3 desktop:block">
              {t(`common:weather.${WEATHER.summary}`)} · {windText(WEATHER.wind)}
            </div>
          </div>
        </div>

        <LanguageSwitcher />
        <Button
          variant="ghost"
          size="md"
          iconOnly
          onClick={toggleTheme}
          aria-label={nextTheme === 'dark' ? t('topBar.themeToDark') : t('topBar.themeToLight')}
          className="text-text-2"
        >
          {theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
        </Button>
        <button
          type="button"
          aria-label={t('topBar.account', { name: CURRENT_USER.name, role: t(`roles.${ROLE_KEYS[CURRENT_USER.role]}`) })}
          className="h-11 w-11 flex-none cursor-pointer rounded-full border-0 bg-brand-weak text-body font-bold text-brand-text focus-ring desktop:h-10 desktop:w-10"
        >
          {CURRENT_USER.initials}
        </button>

        {searchOpen && !desktop && (
          <div className="absolute left-0 right-0 top-full border-b border-border bg-surface px-4 py-3 shadow-md tablet:px-6">
            {searchField}
          </div>
        )}
      </div>
    </header>
  );
}
