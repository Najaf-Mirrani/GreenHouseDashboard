import { render, screen, within } from '@testing-library/react';
import { Droplet } from 'lucide-react';
import { KpiCard, type KpiCardProps } from './KpiCard';

const base: KpiCardProps = {
  label: 'Humidity',
  icon: <Droplet aria-hidden="true" />,
  status: 'normal',
  value: '87',
  unit: '% RH',
  delta: '+2',
  reference: 'Limit 85 %',
  trend: [80, 82, 84, 86, 87],
  trendReference: 85,
};

const renderCard = (props: Partial<KpiCardProps> = {}) => render(<KpiCard {...base} {...props} />);
const card = () => screen.getByRole('region', { name: 'Humidity' });

describe('KpiCard', () => {
  it.each([
    { status: 'normal', word: 'Normal', icon: 'lucide-circle-check' },
    { status: 'warning', word: 'Warning', icon: 'lucide-triangle-alert' },
    { status: 'alarm', word: 'Alarm', icon: 'lucide-octagon-alert' },
  ] as const)('shows the $status status as an icon plus the word "$word"', ({ status, word, icon }) => {
    renderCard({ status });

    const badge = within(card()).getByText(word);
    // Status is never colour alone: a distinct icon shape sits inside the badge.
    expect(badge.querySelector(`svg.${icon}`)).toBeInTheDocument();
    expect(card()).toHaveAttribute('data-status', status);
  });

  it('shows the value, unit, reference and an explained delta', () => {
    renderCard();

    expect(within(card()).getByText('87')).toBeInTheDocument();
    expect(within(card()).getByText('% RH')).toBeInTheDocument();
    expect(within(card()).getByText('Limit 85 %')).toBeInTheDocument();
    expect(within(card()).getByText('change in the last hour')).toHaveClass('sr-only');
  });

  it('draws the dashed reference line on the sparkline only when not normal', () => {
    const { rerender, container } = renderCard({ status: 'normal' });
    expect(container.querySelector('line[stroke-dasharray]')).not.toBeInTheDocument();

    rerender(<KpiCard {...base} status="alarm" />);
    expect(container.querySelector('line[stroke-dasharray]')).toBeInTheDocument();
  });

  it('shows a busy skeleton without value or status while loading', () => {
    renderCard({ status: 'loading' });

    const loading = screen.getByRole('region', { name: 'Humidity, loading' });
    expect(loading).toHaveAttribute('aria-busy', 'true');
    expect(within(loading).getByText('Loading humidity')).toBeInTheDocument();
    expect(screen.queryByText('87')).not.toBeInTheDocument();
    expect(screen.queryByText(/normal|warning|alarm/i)).not.toBeInTheDocument();
  });
});
