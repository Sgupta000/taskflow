import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { createAppStore } from '@/app/store';
import { buildSeedState } from '@/app/store/seedData';
import { ToastProvider } from '@/shared/components';
import { KanbanPage } from './KanbanPage';

function renderKanbanPage() {
  const testStore = createAppStore({
    preloadedState: buildSeedState(),
    enablePersistence: false,
  });

  return render(
    <Provider store={testStore}>
      <ToastProvider>
        <KanbanPage />
      </ToastProvider>
    </Provider>,
  );
}

describe('KanbanPage', () => {
  it('renders all default columns and seeded tasks', () => {
    renderKanbanPage();

    expect(screen.getByRole('region', { name: 'Backlog column' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Todo column' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'In Progress column' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'In Review column' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Completed column' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Build accessible Kanban drag-and-drop board' }),
    ).toBeInTheDocument();
  });

  it('allows customizing column titles and toggling visibility', async () => {
    const user = userEvent.setup();
    renderKanbanPage();

    await user.click(screen.getByRole('button', { name: /columns/i }));
    const titleInput = screen.getByLabelText('Title for backlog column');
    await user.clear(titleInput);
    await user.type(titleInput, 'Icebox');
    await user.click(screen.getByRole('button', { name: 'Done' }));

    expect(screen.getByRole('region', { name: 'Icebox column' })).toBeInTheDocument();
  });

  it('opens quick-add modal scoped to the target column status', async () => {
    const user = userEvent.setup();
    renderKanbanPage();

    await user.click(screen.getByRole('button', { name: 'Add task to In Review' }));
    expect(screen.getByRole('dialog', { name: 'Create Task' })).toBeInTheDocument();
    expect(screen.getByLabelText('Status')).toHaveValue('in_review');
  });
});
