import { describe, expect, it } from 'vitest';
import type { Task } from '@/shared/types';
import {
  bulkDeleted,
  bulkPriorityUpdated,
  bulkStatusUpdated,
  projectUnlinked,
  subtaskAdded,
  subtaskToggled,
  taskAdded,
  taskDeleted,
  taskMoved,
  tasksReducer,
  taskStatusToggled,
} from './tasksSlice';

function makeTask(overrides: Partial<Task> & { id: string }): Task {
  return {
    projectId: 'proj_1',
    title: `Task ${overrides.id}`,
    description: '',
    priority: 'medium',
    status: 'todo',
    labels: [],
    dueDate: null,
    reminderAt: null,
    subtasks: [],
    dependencyIds: [],
    order: 0,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    completedAt: null,
    ...overrides,
  };
}

describe('tasksSlice', () => {
  it('adds, toggles completion, and sets completedAt timestamp correctly', () => {
    let state = tasksReducer(undefined, taskAdded(makeTask({ id: 't1' })));
    expect(state.entities.t1?.completedAt).toBeNull();

    state = tasksReducer(state, taskStatusToggled('t1'));
    expect(state.entities.t1?.status).toBe('completed');
    expect(state.entities.t1?.completedAt).not.toBeNull();

    state = tasksReducer(state, taskStatusToggled('t1'));
    expect(state.entities.t1?.status).toBe('todo');
    expect(state.entities.t1?.completedAt).toBeNull();
  });

  it('scrubs deleted task IDs from dependencyIds of remaining tasks', () => {
    let state = tasksReducer(undefined, taskAdded(makeTask({ id: 't1' })));
    state = tasksReducer(state, taskAdded(makeTask({ id: 't2', dependencyIds: ['t1'] })));

    state = tasksReducer(state, taskDeleted('t1'));
    expect(state.entities.t1).toBeUndefined();
    expect(state.entities.t2?.dependencyIds).toEqual([]);
  });

  it('moves tasks between columns and updates order', () => {
    let state = tasksReducer(undefined, taskAdded(makeTask({ id: 't1', status: 'todo', order: 0 })));
    state = tasksReducer(
      state,
      taskMoved({ taskId: 't1', targetStatus: 'in_progress', targetOrder: 3 }),
    );

    expect(state.entities.t1?.status).toBe('in_progress');
    expect(state.entities.t1?.order).toBe(3);
  });

  it('adds and toggles subtasks', () => {
    let state = tasksReducer(undefined, taskAdded(makeTask({ id: 't1' })));
    state = tasksReducer(state, subtaskAdded({ taskId: 't1', title: 'Write tests' }));

    const subtaskId = state.entities.t1?.subtasks[0]?.id;
    expect(subtaskId).toBeDefined();
    if (!subtaskId) return;

    state = tasksReducer(state, subtaskToggled({ taskId: 't1', subtaskId }));
    expect(state.entities.t1?.subtasks[0]?.isCompleted).toBe(true);
  });

  it('supports bulk status, priority, delete, and projectUnlinked', () => {
    let state = tasksReducer(undefined, taskAdded(makeTask({ id: 't1', projectId: 'proj_a' })));
    state = tasksReducer(
      state,
      taskAdded(makeTask({ id: 't2', projectId: 'proj_a', dependencyIds: ['t1'] })),
    );

    state = tasksReducer(state, bulkPriorityUpdated({ ids: ['t1', 't2'], priority: 'critical' }));
    expect(state.entities.t1?.priority).toBe('critical');
    expect(state.entities.t2?.priority).toBe('critical');

    state = tasksReducer(state, bulkStatusUpdated({ ids: ['t1'], status: 'completed' }));
    expect(state.entities.t1?.status).toBe('completed');

    state = tasksReducer(state, projectUnlinked('proj_a'));
    expect(state.entities.t1?.projectId).toBeNull();
    expect(state.entities.t2?.projectId).toBeNull();

    state = tasksReducer(state, bulkDeleted(['t1']));
    expect(state.entities.t1).toBeUndefined();
    expect(state.entities.t2?.dependencyIds).toEqual([]);
  });
});
