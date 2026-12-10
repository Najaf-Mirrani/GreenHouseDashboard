import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';
import { Button } from './Button';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  /** Icon tile shown left of the title. */
  icon?: ReactNode;
  children?: ReactNode;
  /** Action buttons, right-aligned. */
  footer?: ReactNode;
  /** Element focused when the dialog opens. Defaults to the first focusable element. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Element focused after closing. Defaults to the element that had focus before opening. */
  finalFocusRef?: RefObject<HTMLElement | null>;
  /** Width class; 560 px by default. */
  widthClassName?: string;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Modal dialog: traps focus, closes on Escape or backdrop click, returns focus to the trigger,
 * and makes the rest of the app inert while open.
 */
export function Dialog({ open, onClose, title, description, icon, children, footer, initialFocusRef, finalFocusRef, widthClassName = 'w-[560px]' }: DialogProps) {
  const { t } = useTranslation('shell');
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const finalFocusRefRef = useRef(finalFocusRef);

  useEffect(() => {
    onCloseRef.current = onClose;
    finalFocusRefRef.current = finalFocusRef;
  }, [onClose, finalFocusRef]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const root = document.getElementById('root');
    if (root) root.inert = true;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    const panel = panelRef.current;
    const first = initialFocusRef?.current ?? panel?.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (!firstItem || !lastItem) return;
      if (e.shiftKey && document.activeElement === firstItem) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && document.activeElement === lastItem) {
        e.preventDefault();
        firstItem.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (root) root.inert = false;
      document.body.style.overflow = overflow;
      // Read at close time: the caller may pick the target while the dialog is open.
      const target = finalFocusRefRef.current?.current ?? previouslyFocused;
      target?.focus();
    };
  }, [open, initialFocusRef]);

  if (!open) return null;

  return createPortal(
    // Backdrop click is a pointer-only shortcut; keyboard users have Escape and the Close button.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className="fixed inset-0 z-overlay flex items-start justify-center overflow-y-auto bg-overlay px-4 pb-6 pt-16 tablet:px-6 tablet:pt-40"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className={cn(widthClassName, 'max-w-full rounded-lg border border-border bg-surface text-text shadow-lg')}
      >
        <div className="flex items-start gap-4 px-6 pt-6">
          {icon}
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-h2">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-1.5 text-text-3">
                {description}
              </p>
            )}
          </div>
          <Button variant="ghost" iconOnly aria-label={t('ui.close')} onClick={onClose} className="-mr-2 -mt-2">
            <X size={20} aria-hidden="true" />
          </Button>
        </div>
        {children && <div className="px-6 pt-4 tablet:pl-20">{children}</div>}
        {footer && <div className="flex flex-wrap justify-end gap-3 p-6">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
