import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { ErrorBoundary, RouteLoadingFallback } from '@/shared/components';
import { AppLayout } from './AppLayout';

const DashboardPage = lazy(() =>
  import('@/features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const KanbanPage = lazy(() =>
  import('@/features/kanban/KanbanPage').then((m) => ({ default: m.KanbanPage })),
);
const TasksPage = lazy(() =>
  import('@/features/tasks/TasksPage').then((m) => ({ default: m.TasksPage })),
);
const ProjectsPage = lazy(() =>
  import('@/features/projects/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
);
const SettingsPage = lazy(() =>
  import('@/features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

function withRouteBoundary(element: ReactNode): ReactNode {
  return (
    <ErrorBoundary>
      <Suspense fallback={<RouteLoadingFallback />}>{element}</Suspense>
    </ErrorBoundary>
  );
}

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: withRouteBoundary(<DashboardPage />) },
      { path: 'board', element: withRouteBoundary(<KanbanPage />) },
      { path: 'tasks', element: withRouteBoundary(<TasksPage />) },
      { path: 'projects', element: withRouteBoundary(<ProjectsPage />) },
      { path: 'settings', element: withRouteBoundary(<SettingsPage />) },
    ],
  },
];

export const router = createBrowserRouter(routes);
