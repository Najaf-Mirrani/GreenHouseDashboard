import { useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CircleCheck, X } from 'lucide-react';

interface ToastProps {
  open: boolean;
  onDismiss: () => void;
  children: ReactNode;
  /** Auto-dismiss after this many ms. Default 8 s. */
  duration?: number;
}

/**
 * Success toast. The live region is always mounted so screen readers announce the message
 * when it appears.
 */
export function Toast({ open, onDismiss, children, duration = 8000 }: ToastProps) {
  const { t } = useTranslation('shell');
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [open, onDismiss, duration]);

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 top-[84px] z-toast flex justify-end tablet:left-auto tablet:right-8">
      {open && (
        <div className="pointer-events-auto flex items-center gap-3 rounded-toast bg-text py-3 pl-4 pr-3 font-medium text-surface shadow-lg">
          <CircleCheck size={18} aria-hidden="true" className="flex-none text-side-ok" />
          <span>{children}</span>
          <button
            type="button"
            aria-label={t('ui.dismiss')}
            onClick={onDismiss}
            className="flex h-8 w-8 flex-none cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent text-surface focus-ring-tight"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
