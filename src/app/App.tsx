import { useEffect } from 'react';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { HubLayout } from '../hub/components/HubLayout';
import { GameRoutePage } from '../hub/pages/GameRoutePage';
import { GlobalSettingsPage } from '../hub/pages/GlobalSettingsPage';
import { GlobalStatsPage } from '../hub/pages/GlobalStatsPage';
import { HubHomePage } from '../hub/pages/HubHomePage';
import { NotFoundPage } from '../hub/pages/NotFoundPage';
import { useHubStore } from '../hub/store/hubStore';
import { TooltipProvider } from '../shared';

const routes = [
  {
    path: '/',
    element: (
      <HubLayout>
        <HubHomePage />
      </HubLayout>
    ),
  },
  {
    path: '/game/:gameId',
    element: (
      <HubLayout>
        <GameRoutePage />
      </HubLayout>
    ),
  },
  {
    path: '/stats',
    element: (
      <HubLayout>
        <GlobalStatsPage />
      </HubLayout>
    ),
  },
  {
    path: '/settings',
    element: (
      <HubLayout>
        <GlobalSettingsPage />
      </HubLayout>
    ),
  },
  {
    path: '*',
    element: (
      <HubLayout>
        <NotFoundPage />
      </HubLayout>
    ),
  },
];

const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL,
});

export function App() {
  const hydrate = useHubStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <TooltipProvider>
      <RouterProvider router={router} />
    </TooltipProvider>
  );
}
