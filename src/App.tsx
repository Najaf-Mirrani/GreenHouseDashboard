import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AppShell } from '@/components/dashboard/AppShell';
import { GreenhouseProvider } from '@/state/GreenhouseProvider';
import { AppLoading } from '@/pages/AppLoading';
import { NotFound } from '@/pages/NotFound';
import { Placeholder } from '@/pages/Placeholder';

/*
 * Pages load on demand, so the first visit only downloads the shell and the page it opens.
 * The chart library ships with Overview, the only page that uses it.
 */
const router = createBrowserRouter([
  {
    element: <AppShell />,
    HydrateFallback: AppLoading,
    children: [
      { index: true, lazy: async () => ({ Component: (await import('@/pages/Overview')).Overview }) },
      { path: 'climate', lazy: async () => ({ Component: (await import('@/pages/ClimateControl')).ClimateControl }) },
      { path: 'alarms', lazy: async () => ({ Component: (await import('@/pages/Alarms')).Alarms }) },
      { path: 'irrigation', element: <Placeholder title="Irrigation" /> },
      { path: 'reports', element: <Placeholder title="Reports" /> },
      { path: 'settings', element: <Placeholder title="Settings" /> },
      { path: 'ui', lazy: async () => ({ Component: (await import('@/pages/UiKit')).UiKit }) },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export function App() {
  const { i18n } = useTranslation();
  return (
    <GreenhouseProvider>
      {/* A language change remounts the pages so every computed label is rebuilt. Shared state
          (setpoints, acknowledged alarms) lives in the provider above and is kept. */}
      <RouterProvider key={i18n.language} router={router} />
    </GreenhouseProvider>
  );
}
