import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import { GreenhouseProvider } from '@/state/GreenhouseProvider';

/** Connected immediately and no live ticks during a test, so the DOM stays still. */
const QUIET_LIVE = { connectDelay: 0, minInterval: 3_600_000, maxInterval: 3_600_000 };

/** Render a page inside the app providers. */
export function renderWithApp(ui: ReactElement, { route = '/' }: { route?: string } = {}) {
  const user = userEvent.setup();
  const result = render(
    <MemoryRouter initialEntries={[route]}>
      <GreenhouseProvider liveOptions={QUIET_LIVE}>{ui}</GreenhouseProvider>
    </MemoryRouter>,
  );
  return { user, ...result };
}
