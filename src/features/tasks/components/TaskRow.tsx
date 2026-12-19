import { memo } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Copy,
  GitBranch,
  ListChecks,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Badge, Button, PriorityBadge, StatusBadge } from '@/shared/components';
import { cn, formatShortDate, isOverdue } from '@/shared/lib';
import type { Project, Task } from '@/shared/types';
import { getBlockingTasks, getSubtaskProgress } from '@/features/tasks/lib/taskUtils';

export interface TaskRowProps {
  readonly task: Task;
  readonly allTasks: readonly Task[];
  readonly project?: Project;
  readonly isSelected: boolean;
  readonly onToggleSelect: (taskId: string) => void;
  readonly onToggleComplete: (taskId: string) => void;
  readonly onOpenDetail: (taskId: string) => void;
  readonly onEdit: (task: Task) => void;
  readonly onDuplicate: (taskId: string) => void;
  readonly onDelete: (taskId: string) => void;
}

export const TaskRow = memo(function TaskRow({
  task,
  allTasks,
  project,
  isSelected,
  onToggleSelect,
  onToggleComplete,
  onOpenDetail,
  onEdit,
  onDuplicate,
  onDelete,
}: TaskRowProps) {
  const isCompleted = task.status === 'completed';
  const overdue = !isCompleted && isOverdue(task.dueDate);
  const subtaskProgress = getSubtaskProgress(task.subtasks);
  const blockingTasks = getBlockingTasks(task, allTasks);

  return (
    <article
      className={cn(
        'group flex flex-col gap-3 rounded-xl border bg-[var(--color-surface)] p-4 transition-colors sm:flex-row sm:items-center',
        isSelected
          ? 'border-[var(--color-brand-500)] bg-[var(--color-brand-50)]/40 dark:bg-[var(--color-brand-500)]/10'
          : 'border-[var(--color-border)] hover:border-[var(--color-border-strong)]',
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => {
            onToggleSelect(task.id);
          }}
          aria-label={`Select task ${task.title}`}
          className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-[var(--color-border-strong)] accent-[var(--color-brand-600)]"
        />

        <button
          type="button"
          onClick={() => {
            onToggleComplete(task.id);
          }}
          aria-label={
            isCompleted ? `Mark "${task.title}" incomplete` : `Mark "${task.title}" completed`
          }
          className={cn(
            'mt-0.5 shrink-0 cursor-pointer transition-colors',
            isCompleted
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-[var(--color-text-muted)] hover:text-[var(--color-brand-600)]',
          )}
        >
          {isCompleted ? (
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Circle className="h-5 w-5" aria-hidden="true" />
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onOpenDetail(task.id);
              }}
              className={cn(
                'cursor-pointer text-left text-sm font-semibold hover:text-[var(--color-brand-600)] hover:underline',
                isCompleted
                  ? 'text-[var(--color-text-muted)] line-through'
                  : 'text-[var(--color-text-primary)]',
              )}
            >
              {task.title}
            </button>
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
            {blockingTasks.length > 0 ? (
              <Badge variant="danger">
                <GitBranch className="h-3 w-3" aria-hidden="true" />
                Blocked ({blockingTasks.length})
              </Badge>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--color-text-muted)]">
            {project ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-text-secondary)]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: project.color }}
                  aria-hidden="true"
                />
                {project.name}
              </span>
            ) : null}

            {task.dueDate ? (
              <span
                className={cn(
                  'inline-flex items-center gap-1',
                  overdue && 'font-medium text-red-600 dark:text-red-400',
                )}
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {overdue ? 'Overdue · ' : ''}
                {formatShortDate(task.dueDate)}
              </span>
            ) : null}

            {subtaskProgress.total > 0 ? (
              <span className="inline-flex items-center gap-1">
                <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                {subtaskProgress.completed}/{subtaskProgress.total} subtasks
              </span>
            ) : null}

            {task.labels.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1">
                {task.labels.map((label) => (
                  <span
                    key={label}
                    className="rounded-md bg-[var(--color-surface-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-text-secondary)]"
                  >
                    #{label}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Edit "${task.title}"`}
          title="Edit"
          onClick={() => {
            onEdit(task);
          }}
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Duplicate "${task.title}"`}
          title="Duplicate"
          onClick={() => {
            onDuplicate(task.id);
          }}
        >
          <Copy className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Delete "${task.title}"`}
          title="Delete"
          onClick={() => {
            onDelete(task.id);
          }}
          className="hover:text-red-600 dark:hover:text-red-400"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </article>
  );
});
