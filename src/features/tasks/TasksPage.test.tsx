import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { createAppStore } from '@/app/store';
import { buildSeedState } from '@/app/store/seedData';
import { ToastProvider } from '@/shared/components';
import { TasksPage } from './TasksPage';

function renderTasksPage(initialEntry = '/tasks') {
  const testStore = createAppStore({
    preloadedState: buildSeedState(),
    enablePersistence: false,
  });

  return render(
    <Provider store={testStore}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <ToastProvider>
          <TasksPage />
        </ToastProvider>
      </MemoryRouter>
    </Provider>,
  );
}

describe('TasksPage integration', () => {
  it('creates a new task and opens its detail drawer to add a subtask', async () => {
    const user = userEvent.setup();
    renderTasksPage();

    await user.click(screen.getByRole('button', { name: /new task/i }));
    await user.type(screen.getByLabelText('Title'), 'Configure Playwright E2E');
    await user.click(screen.getByRole('button', { name: 'Create Task' }));

    const taskLink = await screen.findByRole('button', { name: 'Configure Playwright E2E' });
    expect(taskLink).toBeInTheDocument();

    await user.click(taskLink);
    expect(screen.getByRole('dialog', { name: /task details/i })).toBeInTheDocument();

    await user.type(screen.getByLabelText('New subtask title'), 'Write smoke spec');
    await user.click(screen.getByRole('button', { name: /^add$/i }));

    expect(await screen.findByText('Write smoke spec')).toBeInTheDocument();
  });

  it('supports bulk selection and completing multiple tasks', async () => {
    const user = userEvent.setup();
    renderTasksPage();

    await user.click(
      screen.getByLabelText('Select task Build accessible Kanban drag-and-drop board'),
    );

    expect(screen.getByRole('region', { name: /bulk task actions/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^complete$/i }));

    expect(screen.queryByRole('region', { name: /bulk task actions/i })).not.toBeInTheDocument();
  });

  it('filters tasks via debounced search and resets with Clear All', async () => {
    const user = userEvent.setup();
    renderTasksPage();

    await user.type(screen.getByLabelText('Search tasks'), 'Recharts');

    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Finalize accessible design system tokens' }),
      ).not.toBeInTheDocument();
    });
    expect(
      screen.getByRole('button', { name: 'Create weekly completion & priority charts' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear all/i }));

    expect(
      await screen.findByRole('button', { name: 'Finalize accessible design system tokens' }),
    ).toBeInTheDocument();
  });
});
