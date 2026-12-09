import { useState, type ReactNode } from 'react';
import { Check, SlidersHorizontal } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Badge, Count } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { NumberStepper } from '@/components/ui/NumberStepper';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { Slider } from '@/components/ui/Slider';
import { StatusIcon } from '@/components/ui/StatusIcon';
import { TabPanel, Tabs } from '@/components/ui/Tabs';
import { Toast } from '@/components/ui/Toast';
import { Toggle } from '@/components/ui/Toggle';
import { TONE_LABEL, type Tone } from '@/components/ui/tone';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader title={title} subtitle={note} />
      <div className="flex flex-col gap-5 p-5">{children}</div>
    </Card>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid items-center gap-3 tablet:grid-cols-[140px_1fr]">
      <div className="text-caption font-semibold uppercase tracking-[0.05em] text-text-3">{label}</div>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

const TONES: Tone[] = ['ok', 'warning', 'alarm', 'info'];

/**
 * Living version of the design system page (design/DesignSystem.dc.html).
 * Hover, pressed and focus states are real: hover, click or Tab through them.
 */
export function UiKit() {
  useDocumentTitle('UI kit');
  const [seg, setSeg] = useState<'temperature' | 'humidity' | 'co2' | 'light'>('temperature');
  const [tab, setTab] = useState<'setpoints' | 'heating' | 'ventilation'>('setpoints');
  const [toggle, setToggle] = useState(true);
  const [chip, setChip] = useState(true);
  const [slider, setSlider] = useState(21);
  const [stepper, setStepper] = useState('21.0');
  const [dialog, setDialog] = useState(false);
  const [toast, setToast] = useState(false);

  return (
    <>
      <PageHeader
        eyebrow="GreenHouse design system · v1.0"
        title="UI kit"
        description="Every primitive with its variants. Hover, pressed and focus states are live: use the mouse or Tab through them."
      />

      <div className="grid gap-6 desktop:grid-cols-2">
        <Section title="Button" note="primary · secondary · ghost · danger · sm | md | touch | lg">
          {(['primary', 'secondary', 'ghost', 'danger'] as const).map((v) => (
            <Row key={v} label={v}>
              <Button variant={v}>{v === 'danger' ? 'Stop CO₂ dosing' : v === 'ghost' ? 'Details' : 'Apply setpoints'}</Button>
              <Button variant={v} disabled>
                Disabled
              </Button>
            </Row>
          ))}
          <Row label="Sizes">
            <Button variant="secondary" size="sm">
              <Check size={16} aria-hidden="true" />
              Small
            </Button>
            <Button variant="secondary" size="md">
              Medium
            </Button>
            <Button variant="secondary" size="touch">
              Touch 44
            </Button>
            <Button variant="secondary" size="lg">
              Large 48
            </Button>
            <Button variant="ghost" iconOnly aria-label="Settings">
              <SlidersHorizontal size={18} aria-hidden="true" />
            </Button>
          </Row>
        </Section>

        <Section title="Badge & status" note="Colour + icon shape + label, always together">
          <Row label="Severity">
            {TONES.map((t) => (
              <Badge key={t} tone={t}>
                {TONE_LABEL[t]}
              </Badge>
            ))}
          </Row>
          <Row label="Alarm state">
            <Badge tone="active">Active</Badge>
            <Badge tone="neutral">Acknowledged</Badge>
            <Badge tone="neutral" className="text-text-3">
              Resolved
            </Badge>
          </Row>
          <Row label="Other">
            <Badge tone="neutral">Automatic</Badge>
            <Badge tone="info">Was 21.0 °C</Badge>
            <Badge tone="brand">Tomato</Badge>
            <Count>3</Count>
          </Row>
          <Row label="Icon shapes">
            {TONES.map((t) => (
              <span key={t} className="inline-flex items-center gap-2">
                <StatusIcon tone={t} size={20} />
                {TONE_LABEL[t]}
              </span>
            ))}
          </Row>
        </Section>

        <Section title="Input" note="default · error · disabled · stepper">
          <div className="grid gap-4 tablet:grid-cols-2">
            <Field label="Day temperature" htmlFor="ui-in-1" help="Target 07:00–17:00">
              <Input id="ui-in-1" defaultValue="21.0" unit="°C" />
            </Field>
            <Field label="Day temperature" htmlFor="ui-in-2" error="Max. day temperature is 26.0 °C" messageId="ui-in-2-msg">
              <Input id="ui-in-2" defaultValue="28.0" unit="°C" invalid aria-describedby="ui-in-2-msg" />
            </Field>
            <Field label="Disabled" htmlFor="ui-in-3">
              <Input id="ui-in-3" defaultValue="21.0" unit="°C" disabled />
            </Field>
            <Field label="Stepper" htmlFor="ui-in-4">
              <NumberStepper
                id="ui-in-4"
                value={stepper}
                onValueChange={setStepper}
                onDecrement={() => setStepper((v) => (Number(v) - 0.5).toFixed(1))}
                onIncrement={() => setStepper((v) => (Number(v) + 0.5).toFixed(1))}
                decrementLabel="Decrease by 0.5 °C"
                incrementLabel="Increase by 0.5 °C"
                unit="°C"
              />
            </Field>
            <Field label="Select" htmlFor="ui-in-5">
              <Select id="ui-in-5" defaultValue="2">
                <option value="1">C1 · Tomato</option>
                <option value="2">C2 · Tomato</option>
              </Select>
            </Field>
          </div>
        </Section>

        <Section title="Slider & toggle" note="Slider always paired with a number input">
          <Slider
            value={slider}
            min={16}
            max={26}
            step={0.5}
            onChange={setSlider}
            label="Day temperature, slider"
            valueText={`${slider.toFixed(1)} °C`}
            minLabel="16.0 °C"
            maxLabel="26.0 °C"
          />
          <Slider value={21} min={16} max={26} step={0.5} onChange={() => undefined} label="Disabled slider" valueText="21.0 °C" disabled />
          <Toggle checked={toggle} onChange={setToggle} label="CO₂ dosing" />
          <Toggle checked={false} onChange={() => undefined} label="Night screen lock (disabled)" disabled />
        </Section>

        <Section title="Tabs, segmented & chips">
          <Tabs
            idPrefix="ui-seg"
            label="Measurement"
            variant="segmented"
            value={seg}
            onChange={setSeg}
            items={[
              { value: 'temperature', label: 'Temperature' },
              { value: 'humidity', label: 'Humidity' },
              { value: 'co2', label: 'CO₂' },
              { value: 'light', label: 'Light' },
            ]}
          />
          <TabPanel idPrefix="ui-seg" value={seg} className="text-meta text-text-3">
            Showing {seg}.
          </TabPanel>
          <Tabs
            idPrefix="ui-tabs"
            label="Climate sections"
            value={tab}
            onChange={setTab}
            items={[
              { value: 'setpoints', label: 'Setpoints' },
              { value: 'heating', label: 'Heating' },
              { value: 'ventilation', label: 'Ventilation' },
            ]}
          />
          <TabPanel idPrefix="ui-tabs" value={tab} className="text-meta text-text-3">
            Section: {tab}.
          </TabPanel>
          <SegmentedControl
            label="Example toggle group"
            value="a"
            onChange={() => undefined}
            options={[
              { value: 'a', label: 'Selected' },
              { value: 'b', label: 'Other' },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <Chip pressed={chip} onClick={() => setChip((c) => !c)}>
              <StatusIcon tone="alarm" color="inherit" />
              Alarm <Count>3</Count>
            </Chip>
            <Chip pressed={false}>Warning</Chip>
          </div>
        </Section>

        <Section title="Feedback" note="Progress, skeleton, dialog, toast">
          <ProgressBar value={35} label="Energy screen: 35 percent" />
          <div aria-busy="true" className="flex flex-col gap-2">
            <Skeleton width="55%" height={20} />
            <Skeleton width="70%" height={40} />
          </div>
          <div className="flex gap-3">
            <Button variant="primary" onClick={() => setDialog(true)}>
              Open dialog
            </Button>
            <Button variant="secondary" onClick={() => setToast(true)}>
              Show toast
            </Button>
          </div>
        </Section>
      </div>

      <Dialog
        open={dialog}
        onClose={() => setDialog(false)}
        title="Example dialog"
        description="Focus is trapped inside. Escape or Cancel closes it and returns focus to the button."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialog(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setDialog(false)}>
              Confirm
            </Button>
          </>
        }
      />
      <Toast open={toast} onDismiss={() => setToast(false)}>
        Saved · example toast
      </Toast>
    </>
  );
}
