import { screen, within } from '@testing-library/react';
import { renderWithApp } from '@/test/renderWithApp';
import { ClimateControl } from './ClimateControl';

// The desktop card and the tablet bar both render one (CSS picks which shows); use the first.
const reviewButton = () => {
  const [first] = screen.getAllByRole('button', { name: 'Review & apply' });
  if (!first) throw new Error('No Review & apply button');
  return first;
};
const dayInput = () => screen.getByRole('spinbutton', { name: 'Day temperature' });

describe('Climate Control · setpoint confirmation flow', () => {
  it('blocks out-of-range values with a message linked to the field', async () => {
    const { user } = renderWithApp(<ClimateControl />, { route: '/climate' });
    expect(reviewButton()).toBeDisabled();

    await user.clear(dayInput());
    await user.type(dayInput(), '27');

    expect(dayInput()).toHaveAttribute('aria-invalid', 'true');
    // Units are joined with a non-breaking space, hence \s.
    expect(dayInput()).toHaveAccessibleDescription(/Max\. day temperature is 26\.0\s°C/);
    expect(reviewButton()).toBeDisabled();
  });

  it('reviews, cancels, then applies a change and records it', async () => {
    const { user } = renderWithApp(<ClimateControl />, { route: '/climate' });

    await user.click(screen.getByRole('button', { name: 'Increase day temperature by 0.5 °C' }));
    expect(dayInput()).toHaveValue(21.5);
    expect(screen.getByText('Was 21.0 °C')).toBeInTheDocument();
    expect(reviewButton()).toBeEnabled();

    // Review shows exactly what will change, with Apply focused.
    await user.click(reviewButton());
    const dialog = screen.getByRole('dialog', { name: 'Apply new setpoints to Compartment 2?' });
    const row = within(dialog).getByRole('row', { name: /Day temperature/ });
    expect(within(row).getByText('21.0 °C')).toBeInTheDocument();
    expect(within(row).getByText('21.5 °C')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Apply to Compartment 2' })).toHaveFocus();

    // Cancel keeps the draft and returns focus to the trigger.
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(reviewButton()).toHaveFocus();
    expect(dayInput()).toHaveValue(21.5);

    // Apply saves it.
    await user.click(reviewButton());
    await user.click(screen.getByRole('button', { name: 'Apply to Compartment 2' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(/Setpoints applied to Compartment 2 · \d\d:\d\d/)).toBeInTheDocument();
    // The change is recorded: the Last change badge now shows the apply time.
    expect(screen.getByText(/Last change \d\d:\d\d · /)).toBeInTheDocument();
    expect(screen.queryByText('Was 21.0 °C')).not.toBeInTheDocument();
    expect(reviewButton()).toBeDisabled();
    // Focus lands on the section heading, since the review buttons are now disabled.
    expect(within(screen.getByRole('heading', { name: 'Setpoints' })).getByText('Setpoints')).toHaveFocus();
  });

  it('discards pending changes', async () => {
    const { user } = renderWithApp(<ClimateControl />, { route: '/climate' });

    await user.click(screen.getByRole('button', { name: 'Decrease humidity limit by 1 %' }));
    expect(screen.getByRole('spinbutton', { name: 'Humidity limit' })).toHaveValue(84);

    await user.click(screen.getByRole('button', { name: 'Discard changes' }));
    expect(screen.getByRole('spinbutton', { name: 'Humidity limit' })).toHaveValue(85);
    expect(reviewButton()).toBeDisabled();
  });
});
