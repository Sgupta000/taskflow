import { memo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, GitBranch, GripVertical, ListChecks } from 'lucide-react';
import { Badge, PriorityBadge } from '@/shared/components';
import { cn, formatShortDate, isOverdue } from '@/shared/lib';
import type { Project, Task } from '@/shared/types';
import { getBlockingTasks, getSubtaskProgress } from '@/features/tasks/lib/taskUtils';

export interface KanbanCardProps {
  readonly task: Task;
  readonly allTasks: readonly Task[];
  readonly project?: Project;
  readonly onOpenDetail?: (taskId: string) => void;
  readonly isOverlay?: boolean;
}

export const KanbanCard = memo(function KanbanCard({
  task,
  allTasks,
  project,
  onOpenDetail,
  isOverlay = false,
}: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'task',
      status: task.status,
    },
    disabled: isOverlay,
  });

  const style = isOverlay
    ? undefined
    : {
        transform: CSS.Transform.toString(transform),
        transition,
      };

  const isCompleted = task.status === 'completed';
  const overdue = !isCompleted && isOverdue(task.dueDate);
  const subtaskProgress = getSubtaskProgress(task.subtasks);
  const blockingTasks = getBlockingTasks(task, allTasks);

  return (
    <article
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      className={cn(
        'group rounded-xl border bg-[var(--color-surface)] p-3.5 shadow-[var(--shadow-card)] transition-shadow',
        isDragging
          ? 'opacity-40 ring-2 ring-[var(--color-brand-500)]/50'
          : 'border-[var(--color-border)] hover:border-[var(--color-border-strong)] hover:shadow-md',
        isOverlay && 'rotate-1 cursor-grabbing shadow-[var(--shadow-overlay)] ring-2 ring-[var(--color-brand-500)]',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <PriorityBadge priority={task.priority} />
          {blockingTasks.length > 0 ? (
            <Badge variant="danger">
              <GitBranch className="h-3 w-3" aria-hidden="true" />
              Blocked
            </Badge>
          ) : null}
        </div>

        {!isOverlay ? (
          <button
            type="button"
            aria-label={`Drag task ${task.title}`}
            className="cursor-grab rounded p-1 text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text-primary)] active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <button
        type="button"
        onClick={() => {
          onOpenDetail?.(task.id);
        }}
        className={cn(
          'mt-2 block w-full cursor-pointer text-left text-sm font-semibold leading-snug hover:text-[var(--color-brand-600)]',
          isCompleted
            ? 'text-[var(--color-text-muted)] line-through'
            : 'text-[var(--color-text-primary)]',
        )}
      >
        {task.title}
      </button>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[var(--color-text-muted)]">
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
            <Calendar className="h-3 w-3" aria-hidden="true" />
            {formatShortDate(task.dueDate)}
          </span>
        ) : null}

        {subtaskProgress.total > 0 ? (
          <span className="inline-flex items-center gap-1">
            <ListChecks className="h-3 w-3" aria-hidden="true" />
            {subtaskProgress.completed}/{subtaskProgress.total}
          </span>
        ) : null}
      </div>
    </article>
  );
});
