import { useCallback, useMemo, useState } from 'react';
import type { SetpointKey, Setpoints } from '@/types';
import {
  SETPOINT_DEFINITIONS,
  crossFieldErrors,
  diffSetpoints,
  formatSetpoint,
  getSetpointDefinition,
  parseSetpoint,
  snapSetpoint,
  type SetpointDiff,
} from '@/data/setpoints';

type DraftText = Record<SetpointKey, string>;

const toText = (values: Setpoints): DraftText =>
  Object.fromEntries(SETPOINT_DEFINITIONS.map((d) => [d.key, formatSetpoint(d, values[d.key])])) as DraftText;

export interface SetpointDraft {
  /** Text in each number field. */
  text: DraftText;
  /** Parsed value per field; the saved value while the field is invalid, so sliders stay put. */
  values: Setpoints;
  errors: Partial<Record<SetpointKey, string>>;
  changes: SetpointDiff[];
  isValid: boolean;
  /** Type into a field; the value is validated but not corrected. */
  setText: (key: SetpointKey, text: string) => void;
  /** Set a value from a slider or stepper; always snapped into range. */
  setValue: (key: SetpointKey, value: number) => void;
  /** Move one step up (+1) or down (−1). */
  step: (key: SetpointKey, direction: 1 | -1) => void;
  /** Back to the saved values. */
  reset: () => void;
}

/**
 * Editable copy of a compartment's setpoints. Nothing reaches the climate computer until the
 * caller applies `values`; remount (e.g. `key={compartmentId}`) to start a draft for another compartment.
 * `initial` starts the draft with suggested values (e.g. from the climate assistant).
 */
export function useSetpointDraft(saved: Setpoints, initial?: Setpoints): SetpointDraft {
  const [text, setTextState] = useState<DraftText>(() => toText(initial ?? saved));

  const { values, errors } = useMemo(() => {
    const parsed: Partial<Setpoints> = {};
    const fieldErrors: Partial<Record<SetpointKey, string>> = {};
    for (const def of SETPOINT_DEFINITIONS) {
      const result = parseSetpoint(def, text[def.key]);
      if (result.ok) parsed[def.key] = result.value;
      else fieldErrors[def.key] = result.error;
    }
    const allErrors = { ...crossFieldErrors(parsed), ...fieldErrors };
    return { values: { ...saved, ...parsed }, errors: allErrors };
  }, [text, saved]);

  const changes = useMemo(() => diffSetpoints(saved, values), [saved, values]);

  const setText = useCallback((key: SetpointKey, next: string) => {
    setTextState((prev) => ({ ...prev, [key]: next }));
  }, []);

  const setValue = useCallback((key: SetpointKey, value: number) => {
    const def = getSetpointDefinition(key);
    setTextState((prev) => ({ ...prev, [key]: formatSetpoint(def, snapSetpoint(def, value)) }));
  }, []);

  const step = useCallback(
    (key: SetpointKey, direction: 1 | -1) => {
      const def = getSetpointDefinition(key);
      setValue(key, values[key] + direction * def.step);
    },
    [setValue, values],
  );

  const reset = useCallback(() => setTextState(toText(saved)), [saved]);

  return {
    text,
    values,
    errors,
    changes,
    isValid: Object.keys(errors).length === 0,
    setText,
    setValue,
    step,
    reset,
  };
}
