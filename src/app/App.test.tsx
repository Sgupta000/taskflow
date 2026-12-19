import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ToastProvider } from '@/shared/components';
import { ThemeProvider } from './providers/ThemeProvider';
import { routes } from './router';
import { createAppStore } from './store';
import { buildSeedState } from './store/seedData';

describe('App routing', () => {
  it('renders the lazy-loaded dashboard route and navigates to the Kanban board', async () => {
    const user = userEvent.setup();
    const memoryRouter = createMemoryRouter(routes, { initialEntries: ['/'] });
    const testStore = createAppStore({
      preloadedState: buildSeedState(),
      enablePersistence: false,
    });

    render(
      <Provider store={testStore}>
        <ThemeProvider>
          <ToastProvider>
            <RouterProvider router={memoryRouter} />
          </ToastProvider>
        </ThemeProvider>
      </Provider>,
    );

    expect(
      await screen.findByRole('heading', { name: /dashboard & analytics/i }, { timeout: 5000 }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /^board$/i }));

    expect(
      await screen.findByRole('heading', { name: /kanban board/i }, { timeout: 5000 }),
    ).toBeInTheDocument();
  });
});
