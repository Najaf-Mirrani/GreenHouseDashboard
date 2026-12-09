import type { ReactNode } from 'react';
import { OctagonAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

interface FieldProps {
  label: ReactNode;
  htmlFor: string;
  help?: ReactNode;
  /** Error message; replaces the help text and is announced via `aria-describedby` on the control. */
  error?: ReactNode;
  /** id for the help / error text, to pass to the control's `aria-describedby`. */
  messageId?: string;
  children: ReactNode;
  className?: string;
}

/** Label + control + help or error text. */
export function Field({ label, htmlFor, help, error, messageId, children, className }: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="text-meta font-semibold text-text">
        {label}
      </label>
      {children}
      {error ? (
        <p id={messageId} className="flex items-center gap-1.5 text-caption font-medium text-alarm">
          <OctagonAlert size={14} aria-hidden="true" className="flex-none" />
          {error}
        </p>
      ) : help ? (
        <p id={messageId} className="text-caption text-text-3">
          {help}
        </p>
      ) : null}
    </div>
  );
}
