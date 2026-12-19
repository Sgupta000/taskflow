import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { createAppStore } from '@/app/store';
import { buildSeedState } from '@/app/store/seedData';
import { DashboardPage } from './DashboardPage';

describe('DashboardPage', () => {
  it('renders live KPI metrics, project overview, and recent activity from Redux', () => {
    const store = createAppStore({
      preloadedState: buildSeedState(),
      enablePersistence: false,
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByRole('heading', { name: /dashboard & analytics/i })).toBeInTheDocument();
    expect(screen.getByText('Total Tasks')).toBeInTheDocument();
    expect(screen.getByText('Weekly Completion Trend')).toBeInTheDocument();
    expect(screen.getByText('Priority Distribution')).toBeInTheDocument();
    expect(screen.getByText('Platform Core')).toBeInTheDocument();
    expect(screen.getByText('Recent Activity')).toBeInTheDocument();
  });
});
