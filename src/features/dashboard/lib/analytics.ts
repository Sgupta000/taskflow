import { isOverdue } from '@/shared/lib';
import { TASK_PRIORITIES, TASK_STATUSES, type Task, type TaskPriority, type TaskStatus } from '@/shared/types';

export interface DashboardMetrics {
  readonly total: number;
  readonly completed: number;
  readonly pending: number;
  readonly overdue: number;
  readonly inProgress: number;
  readonly completionRate: number;
}

export interface PriorityDistributionPoint {
  readonly priority: TaskPriority;
  readonly label: string;
  readonly count: number;
  readonly color: string;
}

export interface WeeklyTrendPoint {
  readonly dateKey: string;
  readonly label: string;
  readonly created: number;
  readonly completed: number;
}

export interface StatusBreakdownPoint {
  readonly status: TaskStatus;
  readonly label: string;
  readonly count: number;
}

const PRIORITY_META: Record<TaskPriority, { label: string; color: string }> = {
  critical: { label: 'Critical', color: '#ef4444' },
  high: { label: 'High', color: '#f59e0b' },
  medium: { label: 'Medium', color: '#0ea5e9' },
  low: { label: 'Low', color: '#64748b' },
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  backlog: 'Backlog',
  todo: 'Todo',
  in_progress: 'In Progress',
  in_review: 'In Review',
  completed: 'Completed',
};

function toUtcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function computeDashboardMetrics(
  tasks: readonly Task[],
  referenceDate: Date = new Date(),
): DashboardMetrics {
  const total = tasks.length;
  if (total === 0) {
    return {
      total: 0,
      completed: 0,
      pending: 0,
      overdue: 0,
      inProgress: 0,
      completionRate: 0,
    };
  }

  let completed = 0;
  let overdue = 0;
  let inProgress = 0;

  for (const task of tasks) {
    if (task.status === 'completed') {
      completed += 1;
    } else {
      if (task.status === 'in_progress') {
        inProgress += 1;
      }
      if (isOverdue(task.dueDate, referenceDate)) {
        overdue += 1;
      }
    }
  }

  const pending = total - completed;
  const completionRate = Math.round((completed / total) * 100);

  return { total, completed, pending, overdue, inProgress, completionRate };
}

export function computePriorityDistribution(
  tasks: readonly Task[],
): PriorityDistributionPoint[] {
  const counts = new Map<TaskPriority, number>();
  for (const priority of TASK_PRIORITIES) {
    counts.set(priority, 0);
  }

  for (const task of tasks) {
    counts.set(task.priority, (counts.get(task.priority) ?? 0) + 1);
  }

  return TASK_PRIORITIES.map((priority) => ({
    priority,
    label: PRIORITY_META[priority].label,
    count: counts.get(priority) ?? 0,
    color: PRIORITY_META[priority].color,
  }));
}

export function computeWeeklyCompletionTrend(
  tasks: readonly Task[],
  referenceDate: Date = new Date(),
): WeeklyTrendPoint[] {
  const dayBuckets = new Map<string, { label: string; created: number; completed: number }>();

  const formatter = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' });

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(referenceDate);
    date.setUTCHours(12, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() - offset);
    const key = toUtcDateKey(date);
    dayBuckets.set(key, {
      label: formatter.format(date),
      created: 0,
      completed: 0,
    });
  }

  for (const task of tasks) {
    const createdKey = task.createdAt.slice(0, 10);
    const createdBucket = dayBuckets.get(createdKey);
    if (createdBucket) {
      createdBucket.created += 1;
    }

    if (task.completedAt) {
      const completedKey = task.completedAt.slice(0, 10);
      const completedBucket = dayBuckets.get(completedKey);
      if (completedBucket) {
        completedBucket.completed += 1;
      }
    }
  }

  return Array.from(dayBuckets.entries()).map(([dateKey, bucket]) => ({
    dateKey,
    label: bucket.label,
    created: bucket.created,
    completed: bucket.completed,
  }));
}

export function computeStatusBreakdown(tasks: readonly Task[]): StatusBreakdownPoint[] {
  const counts = new Map<TaskStatus, number>();
  for (const status of TASK_STATUSES) {
    counts.set(status, 0);
  }
  for (const task of tasks) {
    counts.set(task.status, (counts.get(task.status) ?? 0) + 1);
  }
  return TASK_STATUSES.map((status) => ({
    status,
    label: STATUS_LABELS[status],
    count: counts.get(status) ?? 0,
  }));
}
