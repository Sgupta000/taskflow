import { createId, nowIso } from '@/shared/lib';
import type { ActivityEvent, ActivityEventType, EntityId, Subtask, Task } from '@/shared/types';
import type { TaskFormValues } from '@/shared/validation';

/**
 * Parses a comma-separated labels input into a clean, deduplicated array.
 * Preserves first-seen casing while comparing case-insensitively.
 */
export function parseLabelsInput(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of raw.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }

  return result;
}

/**
 * Computes completion metrics for a task's subtask checklist.
 */
export function getSubtaskProgress(subtasks: readonly Subtask[]): {
  completed: number;
  total: number;
  percent: number;
} {
  const total = subtasks.length;
  if (total === 0) {
    return { completed: 0, total: 0, percent: 0 };
  }
  const completed = subtasks.filter((subtask) => subtask.isCompleted).length;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

/**
 * Detects whether adding `candidateDependencyId` as a dependency of `taskId`
 * would introduce a circular dependency chain (e.g., A -> B -> A).
 *
 * Uses iterative DFS to avoid call-stack overflow on deep dependency graphs.
 */
export function hasDependencyCycle(
  tasks: readonly Task[],
  taskId: EntityId,
  candidateDependencyId: EntityId,
): boolean {
  if (taskId === candidateDependencyId) {
    return true;
  }

  const dependencyMap = new Map<EntityId, readonly EntityId[]>();
  for (const task of tasks) {
    dependencyMap.set(task.id, task.dependencyIds);
  }

  const visited = new Set<EntityId>();
  const stack: EntityId[] = [candidateDependencyId];

  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) continue;
    if (current === taskId) {
      return true;
    }
    if (visited.has(current)) continue;
    visited.add(current);

    const nextDeps = dependencyMap.get(current);
    if (nextDeps) {
      for (const depId of nextDeps) {
        if (!visited.has(depId)) {
          stack.push(depId);
        }
      }
    }
  }

  return false;
}

/**
 * Returns a list of tasks that are still incomplete and blocking the given task.
 */
export function getBlockingTasks(task: Task, allTasks: readonly Task[]): Task[] {
  if (task.dependencyIds.length === 0) return [];
  const lookup = new Map(allTasks.map((item) => [item.id, item]));
  return task.dependencyIds
    .map((id) => lookup.get(id))
    .filter((dep): dep is Task => dep !== undefined && dep.status !== 'completed');
}

export function createActivityEvent(
  taskId: EntityId,
  type: ActivityEventType,
  message: string,
): ActivityEvent {
  return {
    id: createId('act'),
    taskId,
    type,
    message,
    timestamp: nowIso(),
  };
}

export function createTaskFromForm(values: TaskFormValues, order: number): {
  task: Task;
  activity: ActivityEvent;
} {
  const timestamp = nowIso();
  const id = createId('task');
  const dueDate = values.dueDate ? new Date(values.dueDate).toISOString() : null;
  const reminderAt = values.reminderAt ? new Date(values.reminderAt).toISOString() : null;

  const task: Task = {
    id,
    projectId: values.projectId || null,
    title: values.title.trim(),
    description: values.description,
    priority: values.priority,
    status: values.status,
    labels: parseLabelsInput(values.labelsInput),
    dueDate,
    reminderAt,
    subtasks: [],
    dependencyIds: Array.from(new Set(values.dependencyIds)),
    order,
    createdAt: timestamp,
    updatedAt: timestamp,
    completedAt: values.status === 'completed' ? timestamp : null,
  };

  return {
    task,
    activity: createActivityEvent(id, 'created', `Created task "${task.title}"`),
  };
}

export function duplicateTaskEntity(
  source: Task,
  order: number,
): { task: Task; activity: ActivityEvent } {
  const timestamp = nowIso();
  const id = createId('task');

  const task: Task = {
    ...source,
    id,
    title: `${source.title} (Copy)`,
    status: source.status === 'completed' ? 'todo' : source.status,
    subtasks: source.subtasks.map((subtask, index) => ({
      ...subtask,
      id: createId('sub'),
      isCompleted: false,
      order: index,
    })),
    dependencyIds: [...source.dependencyIds],
    labels: [...source.labels],
    order,
    createdAt: timestamp,
    updatedAt: timestamp,
    completedAt: null,
  };

  return {
    task,
    activity: createActivityEvent(id, 'duplicated', `Duplicated from "${source.title}"`),
  };
}

/**
 * Converts an ISO timestamp to `YYYY-MM-DD` for `<input type="date" />`.
 */
export function toDateInputValue(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

/**
 * Converts an ISO timestamp to `YYYY-MM-DDTHH:mm` for `<input type="datetime-local" />`.
 */
export function toDateTimeLocalValue(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
