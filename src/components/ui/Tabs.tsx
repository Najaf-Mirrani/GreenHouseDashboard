import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { segItem, segSizes, segTrack } from './segmented-styles';

export interface TabItem<T extends string> {
  value: T;
  label: ReactNode;
}

interface TabsProps<T extends string> {
  /** Prefix for tab/panel ids; pair with `<TabPanel idPrefix>`. */
  idPrefix: string;
  label: string;
  items: readonly TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  /** `segmented` switches data in place; `underline` switches page sections. */
  variant?: 'segmented' | 'underline';
  className?: string;
}

const tabId = (prefix: string, value: string) => `${prefix}-tab-${value}`;
const panelId = (prefix: string) => `${prefix}-panel`;

/**
 * Accessible tabs: arrow keys, Home and End move between tabs (roving tabindex, automatic activation).
 */
export function Tabs<T extends string>({ idPrefix, label, items, value, onChange, variant = 'underline', className }: TabsProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = items.length - 1;
    const next =
      e.key === 'ArrowRight' ? (index === last ? 0 : index + 1)
      : e.key === 'ArrowLeft' ? (index === 0 ? last : index - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    const item = items[next];
    if (!item) return;
    onChange(item.value);
    refs.current[next]?.focus();
  };

  const underline = variant === 'underline';

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        underline ? 'scrollbar-none flex gap-1 overflow-x-auto border-b border-border' : segTrack,
        className,
      )}
    >
      {items.map((item, i) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={tabId(idPrefix, item.value)}
            aria-selected={selected}
            aria-controls={panelId(idPrefix)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={
              underline
                ? cn(
                    'relative h-12 flex-none cursor-pointer whitespace-nowrap rounded-t-sm border-0 bg-transparent px-[18px] text-body font-medium text-text-3 hover:text-text focus-ring-inset desktop:h-11 desktop:px-3.5',
                    selected && 'font-semibold text-brand-text hover:text-brand-text',
                  )
                : cn(segItem, segSizes.adaptive)
            }
          >
            {item.label}
            {underline && selected && (
              <span aria-hidden="true" className="absolute inset-x-2.5 -bottom-px h-0.5 rounded-sm bg-brand-text" />
            )}
          </button>
        );
      })}
    </div>
  );
}

interface TabPanelProps {
  idPrefix: string;
  value: string;
  children: ReactNode;
  className?: string;
}

export function TabPanel({ idPrefix, value, children, className }: TabPanelProps) {
  return (
    <div role="tabpanel" id={panelId(idPrefix)} aria-labelledby={tabId(idPrefix, value)} className={className}>
      {children}
    </div>
  );
}
