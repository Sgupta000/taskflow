import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskFormModal } from './TaskFormModal';

describe('TaskFormModal', () => {
  it('displays validation error when submitted without a title', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <TaskFormModal
        isOpen={true}
        onClose={vi.fn()}
        onSubmit={onSubmit}
        projects={[]}
        allTasks={[]}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Create Task' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Task title is required');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits validated task payload and closes the modal', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onClose = vi.fn();

    render(
      <TaskFormModal
        isOpen={true}
        onClose={onClose}
        onSubmit={onSubmit}
        projects={[]}
        allTasks={[]}
      />,
    );

    await user.type(screen.getByLabelText('Title'), 'Build Kanban Board');
    await user.selectOptions(screen.getByLabelText('Priority'), 'critical');
    await user.type(screen.getByLabelText('Labels'), 'kanban, dnd');
    await user.click(screen.getByRole('button', { name: 'Create Task' }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Build Kanban Board',
        priority: 'critical',
        labelsInput: 'kanban, dnd',
        projectId: null,
      }),
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
