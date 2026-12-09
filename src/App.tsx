import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppShell } from '@/components/dashboard/AppShell';
import { GreenhouseProvider } from '@/state/GreenhouseProvider';
import { Alarms } from '@/pages/Alarms';
import { ClimateControl } from '@/pages/ClimateControl';
import { NotFound } from '@/pages/NotFound';
import { Overview } from '@/pages/Overview';
import { Placeholder } from '@/pages/Placeholder';
import { UiKit } from '@/pages/UiKit';

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { index: true, element: <Overview /> },
      { path: 'climate', element: <ClimateControl /> },
      { path: 'alarms', element: <Alarms /> },
      { path: 'irrigation', element: <Placeholder title="Irrigation" /> },
      { path: 'reports', element: <Placeholder title="Reports" /> },
      { path: 'settings', element: <Placeholder title="Settings" /> },
      { path: 'ui', element: <UiKit /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export function App() {
  return (
    <GreenhouseProvider>
      <RouterProvider router={router} />
    </GreenhouseProvider>
  );
}
