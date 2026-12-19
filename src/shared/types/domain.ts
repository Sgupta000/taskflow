/**
 * Shared domain types for TaskFlow.
 * Kept strictly typed and centralized so feature slices and selectors share
 * a single source of truth without circular imports.
 */

export type EntityId = string;
export type ISODateString = string;

export const TASK_PRIORITIES = ['critical', 'high', 'medium', 'low'] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const TASK_STATUSES = ['backlog', 'todo', 'in_progress', 'in_review', 'completed'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface Subtask {
  readonly id: EntityId;
  readonly title: string;
  readonly isCompleted: boolean;
  readonly order: number;
}

export type ActivityEventType =
  | 'created'
  | 'updated'
  | 'status_changed'
  | 'priority_changed'
  | 'subtask_added'
  | 'subtask_completed'
  | 'comment_added'
  | 'duplicated';

export interface ActivityEvent {
  readonly id: EntityId;
  readonly taskId: EntityId;
  readonly type: ActivityEventType;
  readonly message: string;
  readonly timestamp: ISODateString;
}

export interface Task {
  readonly id: EntityId;
  readonly projectId: EntityId | null;
  readonly title: string;
  readonly description: string;
  readonly priority: TaskPriority;
  readonly status: TaskStatus;
  readonly labels: readonly string[];
  readonly dueDate: ISODateString | null;
  readonly reminderAt: ISODateString | null;
  readonly subtasks: readonly Subtask[];
  readonly dependencyIds: readonly EntityId[];
  readonly order: number;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
  readonly completedAt: ISODateString | null;
}

export interface Project {
  readonly id: EntityId;
  readonly name: string;
  readonly description: string;
  readonly color: string;
  readonly isArchived: boolean;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
}

export interface NormalizedState<T extends { readonly id: EntityId }> {
  readonly ids: readonly EntityId[];
  readonly entities: Record<EntityId, T | undefined>;
}
