import { describe, expect, it } from 'vitest';
import type { Task } from '@/shared/types';
import {
  computeDashboardMetrics,
  computePriorityDistribution,
  computeWeeklyCompletionTrend,
} from './analytics';

function makeTask(overrides: Partial<Task> & { id: string }): Task {
  return {
    projectId: null,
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
    createdAt: '2026-12-19T10:00:00.000Z',
    updatedAt: '2026-12-19T10:00:00.000Z',
    completedAt: null,
    ...overrides,
  };
}

describe('dashboard analytics', () => {
  const refDate = new Date('2026-12-19T12:00:00.000Z');

  it('returns zeros when task list is empty', () => {
    expect(computeDashboardMetrics([], refDate)).toEqual({
      total: 0,
      completed: 0,
      pending: 0,
      overdue: 0,
      inProgress: 0,
      completionRate: 0,
    });
  });

  it('computes KPIs and excludes completed tasks from overdue count', () => {
    const tasks: Task[] = [
      makeTask({
        id: 't1',
        status: 'completed',
        dueDate: '2026-12-10T00:00:00.000Z',
        completedAt: '2026-12-18T10:00:00.000Z',
      }),
      makeTask({
        id: 't2',
        status: 'in_progress',
        dueDate: '2026-12-15T00:00:00.000Z',
      }),
      makeTask({
        id: 't3',
        status: 'todo',
        dueDate: '2026-12-25T00:00:00.000Z',
      }),
    ];

    expect(computeDashboardMetrics(tasks, refDate)).toEqual({
      total: 3,
      completed: 1,
      pending: 2,
      overdue: 1,
      inProgress: 1,
      completionRate: 33,
    });
  });

  it('computes priority distribution in canonical order', () => {
    const tasks: Task[] = [
      makeTask({ id: 't1', priority: 'critical' }),
      makeTask({ id: 't2', priority: 'critical' }),
      makeTask({ id: 't3', priority: 'low' }),
    ];

    const dist = computePriorityDistribution(tasks);
    expect(dist.map((item) => [item.priority, item.count])).toEqual([
      ['critical', 2],
      ['high', 0],
      ['medium', 0],
      ['low', 1],
    ]);
  });

  it('buckets created and completed tasks into the 7-day trend window', () => {
    const tasks: Task[] = [
      makeTask({
        id: 't1',
        createdAt: '2026-12-19T08:00:00.000Z',
        completedAt: '2026-12-19T11:00:00.000Z',
        status: 'completed',
      }),
      makeTask({
        id: 't2',
        createdAt: '2026-12-13T08:00:00.000Z',
      }),
      makeTask({
        id: 't3',
        createdAt: '2026-11-01T08:00:00.000Z', // outside window
      }),
    ];

    const trend = computeWeeklyCompletionTrend(tasks, refDate);
    expect(trend).toHaveLength(7);
    expect(trend[6]).toMatchObject({ dateKey: '2026-12-19', created: 1, completed: 1 });
    expect(trend[0]).toMatchObject({ dateKey: '2026-12-13', created: 1, completed: 0 });
  });
});
