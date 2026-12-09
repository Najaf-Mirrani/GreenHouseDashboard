import type { Compartment, CompartmentId, Status } from '@/types';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { StatusIcon } from '@/components/ui/StatusIcon';
import { statusTone } from '@/components/ui/tone';

const STATUS_WORD: Record<Status, string> = { normal: 'normal', warning: 'warning', alarm: 'alarm' };

interface CompartmentSwitcherProps {
  compartments: readonly Compartment[];
  statuses: Record<CompartmentId, Status>;
  value: CompartmentId;
  onChange: (id: CompartmentId) => void;
  className?: string;
}

/** Picks the compartment shown on every page. Each option carries its live status (icon + spoken label). */
export function CompartmentSwitcher({ compartments, statuses, value, onChange, className }: CompartmentSwitcherProps) {
  return (
    <SegmentedControl
      label="Compartment"
      value={value}
      onChange={onChange}
      className={className}
      options={compartments.map((c) => ({
        value: c.id,
        icon: <StatusIcon tone={statusTone(statuses[c.id])} />,
        ariaLabel: `Compartment ${c.number}, ${c.crop}, status ${STATUS_WORD[statuses[c.id]]}`,
        label: (
          <>
            C{c.number}
            <span className="hidden desktop:inline"> {c.crop}</span>
          </>
        ),
      }))}
    />
  );
}
