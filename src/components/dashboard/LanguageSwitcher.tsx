import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { LANGUAGES, currentLanguage, setLanguage, type Language } from '@/i18n';
import { cn } from '@/lib/cn';

/** Changing language remounts the pages; this flag puts focus back on the switcher afterwards. */
const REFOCUS_KEY = 'gs-lang-refocus';

/** Top-bar language menu: a compact "EN" / "NL" button with a two-item menu. */
export function LanguageSwitcher() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const active = currentLanguage();

  useEffect(() => {
    if (sessionStorage.getItem(REFOCUS_KEY)) {
      sessionStorage.removeItem(REFOCUS_KEY);
      buttonRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    ref.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent) {
        if (e.key !== 'Escape') return;
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const choose = (lng: Language) => {
    setOpen(false);
    if (lng === active) {
      buttonRef.current?.focus();
      return;
    }
    sessionStorage.setItem(REFOCUS_KEY, '1');
    void setLanguage(lng);
  };

  const onMenuKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = [...(ref.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus();
  };

  return (
    <div ref={ref} className="relative flex-none">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`${t('language.switchTo')}: ${t(`language.${active}`)}`}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent px-2 text-caption font-bold uppercase tracking-wide text-text-2 transition-colors hover:bg-surface-3 hover:text-text focus-ring desktop:h-10 desktop:min-w-10"
      >
        {active}
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          tabIndex={-1}
          aria-label={t('language.label')}
          onKeyDown={onMenuKey}
          className="absolute right-0 top-full z-overlay mt-1 w-44 rounded-lg border border-border bg-surface p-1.5 shadow-lg"
        >
          {LANGUAGES.map((lng) => (
            <button
              key={lng}
              type="button"
              role="menuitemradio"
              aria-checked={lng === active}
              lang={lng}
              onClick={() => choose(lng)}
              className={cn(
                'flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-md border-0 bg-transparent px-3 text-left text-body text-text hover:bg-surface-3 focus-ring-tight desktop:min-h-9',
                lng === active && 'font-semibold',
              )}
            >
              <span className="w-6 text-caption font-bold uppercase text-text-3">{lng}</span>
              {t(`language.${lng}`)}
              {lng === active && <Check size={16} aria-hidden="true" className="ml-auto text-brand-text" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
