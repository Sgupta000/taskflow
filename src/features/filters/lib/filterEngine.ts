import type { Task, TaskPriority, TaskStatus } from '@/shared/types';

export type SortField = 'priority' | 'dueDate' | 'status' | 'title' | 'createdAt';
export type SortDirection = 'asc' | 'desc';

export interface SortRule {
  readonly field: SortField;
  readonly direction: SortDirection;
}

export interface TaskFilterState {
  readonly search: string;
  readonly statuses: readonly TaskStatus[];
  readonly priorities: readonly TaskPriority[];
  readonly projectId: string;
  readonly label: string;
  readonly dueDateFrom: string;
  readonly dueDateTo: string;
  readonly sortRules: readonly SortRule[];
}

export interface SavedFilterPreset {
  readonly id: string;
  readonly name: string;
  readonly filters: TaskFilterState;
}

export const DEFAULT_FILTER_STATE: TaskFilterState = {
  search: '',
  statuses: [],
  priorities: [],
  projectId: '',
  label: '',
  dueDateFrom: '',
  dueDateTo: '',
  sortRules: [
    { field: 'priority', direction: 'desc' },
    { field: 'dueDate', direction: 'asc' },
  ],
};

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

const STATUS_WEIGHT: Record<TaskStatus, number> = {
  backlog: 1,
  todo: 2,
  in_progress: 3,
  in_review: 4,
  completed: 5,
};

function compareByRule(a: Task, b: Task, rule: SortRule): number {
  const factor = rule.direction === 'asc' ? 1 : -1;

  switch (rule.field) {
    case 'priority':
      return (PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority]) * factor;
    case 'status':
      return (STATUS_WEIGHT[a.status] - STATUS_WEIGHT[b.status]) * factor;
    case 'title':
      return a.title.localeCompare(b.title) * factor;
    case 'createdAt':
      return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * factor;
    case 'dueDate': {
      // Keep tasks without due dates at the end regardless of direction.
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return (new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()) * factor;
    }
  }
}

export function applyTaskFiltersAndSort(
  tasks: readonly Task[],
  filters: TaskFilterState,
): Task[] {
  const normalizedSearch = filters.search.trim().toLowerCase();
  const normalizedLabel = filters.label.trim().toLowerCase();
  const fromTime = filters.dueDateFrom ? Date.parse(`${filters.dueDateFrom}T00:00:00.000Z`) : null;
  const toTime = filters.dueDateTo ? Date.parse(`${filters.dueDateTo}T23:59:59.999Z`) : null;

  const filtered = tasks.filter((task) => {
    if (normalizedSearch) {
      const matchesTitle = task.title.toLowerCase().includes(normalizedSearch);
      const matchesDesc = task.description.toLowerCase().includes(normalizedSearch);
      const matchesLabel = task.labels.some((lbl) =>
        lbl.toLowerCase().includes(normalizedSearch),
      );
      if (!matchesTitle && !matchesDesc && !matchesLabel) {
        return false;
      }
    }

    if (filters.statuses.length > 0 && !filters.statuses.includes(task.status)) {
      return false;
    }

    if (filters.priorities.length > 0 && !filters.priorities.includes(task.priority)) {
      return false;
    }

    if (filters.projectId && task.projectId !== filters.projectId) {
      return false;
    }

    if (
      normalizedLabel &&
      !task.labels.some((lbl) => lbl.toLowerCase() === normalizedLabel)
    ) {
      return false;
    }

    if (fromTime !== null || toTime !== null) {
      if (!task.dueDate) return false;
      const dueTime = Date.parse(task.dueDate);
      if (Number.isNaN(dueTime)) return false;
      if (fromTime !== null && dueTime < fromTime) return false;
      if (toTime !== null && dueTime > toTime) return false;
    }

    return true;
  });

  if (filters.sortRules.length === 0) {
    return filtered;
  }

  return filtered.slice().sort((a, b) => {
    for (const rule of filters.sortRules) {
      const diff = compareByRule(a, b, rule);
      if (diff !== 0) return diff;
    }
    return a.order - b.order;
  });
}

export function countActiveFilters(filters: TaskFilterState): number {
  let count = 0;
  if (filters.search.trim()) count += 1;
  if (filters.statuses.length > 0) count += 1;
  if (filters.priorities.length > 0) count += 1;
  if (filters.projectId) count += 1;
  if (filters.label) count += 1;
  if (filters.dueDateFrom || filters.dueDateTo) count += 1;
  return count;
}

export function getAvailableLabels(tasks: readonly Task[]): string[] {
  const seen = new Set<string>();
  const labels: string[] = [];

  for (const task of tasks) {
    for (const label of task.labels) {
      const key = label.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        labels.push(label);
      }
    }
  }

  return labels.sort((a, b) => a.localeCompare(b));
}
