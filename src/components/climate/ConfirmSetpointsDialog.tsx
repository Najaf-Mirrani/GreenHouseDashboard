import { useRef, type ReactNode, type RefObject } from 'react';
import { Check, Info, SlidersHorizontal } from 'lucide-react';
import type { SetpointDiff } from '@/data/setpoints';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { formatClock } from '@/lib/format';

interface ConfirmSetpointsDialogProps {
  open: boolean;
  compartmentNumber: number;
  otherCompartments: number[];
  changes: SetpointDiff[];
  /** When the climate computer picks up the new values. */
  effectiveAt: number;
  onCancel: () => void;
  onConfirm: () => void;
  /** Predicted effect from the digital twin. */
  prediction?: ReactNode;
  /** Where focus goes after applying, since the trigger is disabled by then. */
  finalFocusRef?: RefObject<HTMLElement | null>;
}

function listNumbers(numbers: number[]): string {
  if (numbers.length <= 1) return numbers.join('');
  return `${numbers.slice(0, -1).join(', ')} and ${numbers[numbers.length - 1]}`;
}

/** Review step before setpoints are sent to the climate computer. */
export function ConfirmSetpointsDialog({
  open,
  compartmentNumber,
  otherCompartments,
  changes,
  effectiveAt,
  onCancel,
  onConfirm,
  prediction,
  finalFocusRef,
}: ConfirmSetpointsDialogProps) {
  const applyRef = useRef<HTMLButtonElement>(null);
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      initialFocusRef={applyRef}
      finalFocusRef={finalFocusRef}
      widthClassName={prediction ? 'w-[600px]' : undefined}
      icon={
        <span className="flex h-10 w-10 flex-none items-center justify-center rounded-toast bg-info-bg text-info">
          <SlidersHorizontal size={20} aria-hidden="true" />
        </span>
      }
      title={`Apply new setpoints to Compartment ${compartmentNumber}?`}
      description={`The climate computer starts using these values at ${formatClock(effectiveAt)}. Temperature changes ramp over 30 minutes.`}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button ref={applyRef} variant="primary" onClick={onConfirm}>
            <Check size={16} aria-hidden="true" />
            Apply to Compartment {compartmentNumber}
          </Button>
        </>
      }
    >
      <table className="w-full border-collapse">
        <caption className="sr-only">Setpoint changes</caption>
        <thead>
          <tr className="text-caption font-semibold text-text-3">
            <th scope="col" className="w-[46%] py-2 text-left font-semibold">
              Setting
            </th>
            <th scope="col" className="w-[27%] py-2 text-right font-semibold">
              Current
            </th>
            <th scope="col" className="w-[27%] py-2 text-right font-semibold">
              New
            </th>
          </tr>
        </thead>
        <tbody>
          {changes.map((c) => (
            <tr key={c.key} className="border-t border-border">
              <th scope="row" className="py-2.5 text-left font-medium">
                {c.label}
              </th>
              <td className="py-2.5 text-right text-text-3 tabular">{c.from}</td>
              <td className="py-2.5 text-right font-bold tabular">{c.to}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {prediction && (
        <>
          <h3 className="mt-4 text-caption font-semibold uppercase tracking-[0.05em] text-text-3">Predicted effect · digital twin model</h3>
          <div className="mt-2">{prediction}</div>
        </>
      )}
      <p className="mt-3 flex items-center gap-1.5 text-meta text-text-3">
        <Info size={14} aria-hidden="true" className="flex-none" />
        {prediction
          ? `Only Compartment ${compartmentNumber} changes. Predictions are estimates; you can revert at any time.`
          : `Only Compartment ${compartmentNumber} changes.${otherCompartments.length ? ` Compartments ${listNumbers(otherCompartments)} keep their setpoints.` : ''}`}
      </p>
    </Dialog>
  );
}
