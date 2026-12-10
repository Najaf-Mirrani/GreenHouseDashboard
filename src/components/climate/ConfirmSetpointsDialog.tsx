import { useRef, type ReactNode, type RefObject } from 'react';
import { Check, Info, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { intlLocale } from '@/i18n';
import { compartmentName } from '@/i18n/labels';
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

/** "1, 3 and 4" / "1, 3 en 4" */
function listNumbers(numbers: number[]): string {
  return new Intl.ListFormat(intlLocale(), { type: 'conjunction' }).format(numbers.map(String));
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
  const { t } = useTranslation('climate');
  const applyRef = useRef<HTMLButtonElement>(null);
  const compartment = compartmentName({ number: compartmentNumber });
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
      title={t('confirm.title', { compartment })}
      description={t('confirm.description', { time: formatClock(effectiveAt) })}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            {t('confirm.cancel')}
          </Button>
          <Button ref={applyRef} variant="primary" onClick={onConfirm}>
            <Check size={16} aria-hidden="true" />
            {t('confirm.apply', { compartment })}
          </Button>
        </>
      }
    >
      <table className="w-full border-collapse">
        <caption className="sr-only">{t('confirm.caption')}</caption>
        <thead>
          <tr className="text-caption font-semibold text-text-3">
            <th scope="col" className="w-[46%] py-2 text-left font-semibold">
              {t('confirm.setting')}
            </th>
            <th scope="col" className="w-[27%] py-2 text-right font-semibold">
              {t('confirm.current')}
            </th>
            <th scope="col" className="w-[27%] py-2 text-right font-semibold">
              {t('confirm.new')}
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
          <h3 className="mt-4 text-caption font-semibold uppercase tracking-[0.05em] text-text-3">{t('confirm.predicted')}</h3>
          <div className="mt-2">{prediction}</div>
        </>
      )}
      <p className="mt-3 flex items-center gap-1.5 text-meta text-text-3">
        <Info size={14} aria-hidden="true" className="flex-none" />
        {prediction
          ? t('confirm.notePrediction', { compartment })
          : otherCompartments.length
            ? t('confirm.noteOthers', { compartment, list: listNumbers(otherCompartments) })
            : t('confirm.noteOnly', { compartment })}
      </p>
    </Dialog>
  );
}
