import { isOverdue } from '@/shared/lib';
import type { EntityId, Task } from '@/shared/types';

export const PROJECT_COLORS = [
  '#6366f1', // Indigo
  '#0ea5e9', // Sky
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#ec4899', // Pink
  '#8b5cf6', // Violet
  '#64748b', // Slate
] as const;

export interface ProjectStats {
  readonly total: number;
  readonly completed: number;
  readonly inProgress: number;
  readonly overdue: number;
  readonly completionPercent: number;
}

export function getProjectStats(projectId: EntityId, tasks: readonly Task[]): ProjectStats {
  const projectTasks = tasks.filter((task) => task.projectId === projectId);
  const total = projectTasks.length;

  if (total === 0) {
    return { total: 0, completed: 0, inProgress: 0, overdue: 0, completionPercent: 0 };
  }

  let completed = 0;
  let inProgress = 0;
  let overdue = 0;

  for (const task of projectTasks) {
    if (task.status === 'completed') {
      completed += 1;
    } else {
      if (task.status === 'in_progress') {
        inProgress += 1;
      }
      if (isOverdue(task.dueDate)) {
        overdue += 1;
      }
    }
  }

  return {
    total,
    completed,
    inProgress,
    overdue,
    completionPercent: Math.round((completed / total) * 100),
  };
}
