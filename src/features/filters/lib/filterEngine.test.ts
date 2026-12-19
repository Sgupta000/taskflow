import { describe, expect, it } from 'vitest';
import type { Task } from '@/shared/types';
import {
  applyTaskFiltersAndSort,
  countActiveFilters,
  DEFAULT_FILTER_STATE,
  getAvailableLabels,
} from './filterEngine';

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
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    completedAt: null,
    ...overrides,
  };
}

describe('filterEngine', () => {
  const sampleTasks: Task[] = [
    makeTask({
      id: 'a',
      title: 'Fix auth bug',
      description: 'OAuth refresh loop',
      priority: 'critical',
      status: 'in_progress',
      projectId: 'proj_1',
      labels: ['auth', 'backend'],
      dueDate: '2026-12-20T00:00:00.000Z',
    }),
    makeTask({
      id: 'b',
      title: 'Update README',
      description: 'Add setup guide',
      priority: 'low',
      status: 'todo',
      projectId: 'proj_2',
      labels: ['Docs'],
      dueDate: '2026-12-25T00:00:00.000Z',
    }),
    makeTask({
      id: 'c',
      title: 'Design analytics chart',
      description: 'Weekly completion rate',
      priority: 'critical',
      status: 'todo',
      projectId: 'proj_1',
      labels: ['ui', 'docs'],
      dueDate: null,
    }),
  ];

  it('searches across title, description, and labels case-insensitively', () => {
    const byDesc = applyTaskFiltersAndSort(sampleTasks, {
      ...DEFAULT_FILTER_STATE,
      search: 'oauth',
    });
    expect(byDesc.map((t) => t.id)).toEqual(['a']);

    const byLabel = applyTaskFiltersAndSort(sampleTasks, {
      ...DEFAULT_FILTER_STATE,
      search: 'DOCS',
    });
    expect(byLabel.map((t) => t.id)).toEqual(['c', 'b']);
  });

  it('combines multi-facet filters (status, priority, project, date range)', () => {
    const filtered = applyTaskFiltersAndSort(sampleTasks, {
      ...DEFAULT_FILTER_STATE,
      statuses: ['in_progress', 'todo'],
      priorities: ['critical'],
      projectId: 'proj_1',
      dueDateFrom: '2026-12-19',
      dueDateTo: '2026-12-21',
    });
    // Excludes 'c' because it has no due date when a range is active
    expect(filtered.map((t) => t.id)).toEqual(['a']);
  });

  it('sorts by multiple fields and keeps null due dates last', () => {
    const sorted = applyTaskFiltersAndSort(sampleTasks, {
      ...DEFAULT_FILTER_STATE,
      sortRules: [
        { field: 'priority', direction: 'desc' },
        { field: 'dueDate', direction: 'asc' },
      ],
    });
    expect(sorted.map((t) => t.id)).toEqual(['a', 'c', 'b']);
  });

  it('counts active filters and deduplicates available labels', () => {
    expect(countActiveFilters(DEFAULT_FILTER_STATE)).toBe(0);
    expect(
      countActiveFilters({
        ...DEFAULT_FILTER_STATE,
        search: 'auth',
        statuses: ['todo'],
        dueDateFrom: '2026-12-01',
      }),
    ).toBe(3);

    expect(getAvailableLabels(sampleTasks)).toEqual(['auth', 'backend', 'Docs', 'ui']);
  });
});
