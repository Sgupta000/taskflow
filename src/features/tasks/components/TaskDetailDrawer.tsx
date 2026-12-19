import { useState, type SyntheticEvent } from 'react';
import {
  Bell,
  Calendar,
  Copy,
  GitBranch,
  History,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Badge, Button, Drawer, Input, PriorityBadge, StatusBadge } from '@/shared/components';
import { cn, formatShortDate, isOverdue } from '@/shared/lib';
import type { ActivityEvent, Project, Task } from '@/shared/types';
import { getBlockingTasks, getSubtaskProgress } from '@/features/tasks/lib/taskUtils';
import { RichTextPreview } from './RichTextEditor';

export interface TaskDetailDrawerProps {
  readonly task: Task | null;
  readonly allTasks: readonly Task[];
  readonly project?: Project;
  readonly activities: readonly ActivityEvent[];
  readonly onClose: () => void;
  readonly onEdit: (task: Task) => void;
  readonly onDuplicate: (taskId: string) => void;
  readonly onDelete: (taskId: string) => void;
  readonly onAddSubtask: (taskId: string, title: string) => void;
  readonly onToggleSubtask: (taskId: string, subtaskId: string) => void;
  readonly onDeleteSubtask: (taskId: string, subtaskId: string) => void;
}

export function TaskDetailDrawer({
  task,
  allTasks,
  project,
  activities,
  onClose,
  onEdit,
  onDuplicate,
  onDelete,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
}: TaskDetailDrawerProps) {
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  if (!task) {
    return (
      <Drawer isOpen={false} onClose={onClose} title="Task details">
        {null}
      </Drawer>
    );
  }

  const subtaskProgress = getSubtaskProgress(task.subtasks);
  const blockingTasks = getBlockingTasks(task, allTasks);
  const taskActivities = activities
    .filter((event) => event.taskId === task.id)
    .slice()
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const overdue = task.status !== 'completed' && isOverdue(task.dueDate);

  const handleAddSubtask = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    onAddSubtask(task.id, trimmed);
    setNewSubtaskTitle('');
  };

  return (
    <Drawer
      isOpen={true}
      onClose={onClose}
      title="Task Details"
      size="lg"
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <Button
            variant="danger"
            size="sm"
            leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => {
              onDelete(task.id);
              onClose();
            }}
          >
            Delete
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => {
                onDuplicate(task.id);
              }}
            >
              Duplicate
            </Button>
            <Button
              size="sm"
              leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => {
                onEdit(task);
              }}
            >
              Edit
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
            {project ? (
              <Badge variant="neutral">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: project.color }}
                  aria-hidden="true"
                />
                {project.name}
              </Badge>
            ) : null}
          </div>
          <h3 className="text-xl font-semibold text-[var(--color-text-primary)]">{task.title}</h3>
          <div className="flex flex-wrap gap-4 text-xs text-[var(--color-text-muted)]">
            {task.dueDate ? (
              <span
                className={cn(
                  'inline-flex items-center gap-1.5',
                  overdue && 'font-medium text-red-600 dark:text-red-400',
                )}
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Due {formatShortDate(task.dueDate)}
              </span>
            ) : null}
            {task.reminderAt ? (
              <span className="inline-flex items-center gap-1.5">
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                Reminder {new Date(task.reminderAt).toLocaleString()}
              </span>
            ) : null}
          </div>
          {task.labels.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {task.labels.map((label) => (
                <span
                  key={label}
                  className="rounded-md bg-[var(--color-surface-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--color-text-secondary)]"
                >
                  #{label}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <section className="space-y-2 border-t border-[var(--color-border)] pt-4">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
            Description
          </h4>
          <RichTextPreview content={task.description} />
        </section>

        <section className="space-y-3 border-t border-[var(--color-border)] pt-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              Subtasks ({subtaskProgress.completed}/{subtaskProgress.total})
            </h4>
            {subtaskProgress.total > 0 ? (
              <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                {subtaskProgress.percent}%
              </span>
            ) : null}
          </div>

          {subtaskProgress.total > 0 ? (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--color-brand-600)] transition-all"
                style={{ width: `${String(subtaskProgress.percent)}%` }}
              />
            </div>
          ) : null}

          <div className="space-y-1.5">
            {task.subtasks.map((subtask) => (
              <div
                key={subtask.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--color-border)] px-3 py-2"
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={subtask.isCompleted}
                    onChange={() => {
                      onToggleSubtask(task.id, subtask.id);
                    }}
                    className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-brand-600)]"
                  />
                  <span
                    className={cn(
                      'truncate',
                      subtask.isCompleted
                        ? 'text-[var(--color-text-muted)] line-through'
                        : 'text-[var(--color-text-primary)]',
                    )}
                  >
                    {subtask.title}
                  </span>
                </label>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete subtask "${subtask.title}"`}
                  onClick={() => {
                    onDeleteSubtask(task.id, subtask.id);
                  }}
                  className="h-7 w-7"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddSubtask} className="flex items-start gap-2">
            <Input
              aria-label="New subtask title"
              placeholder="Add a subtask…"
              value={newSubtaskTitle}
              onChange={(event) => {
                setNewSubtaskTitle(event.target.value);
              }}
            />
            <Button
              type="submit"
              variant="secondary"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              Add
            </Button>
          </form>
        </section>

        {task.dependencyIds.length > 0 ? (
          <section className="space-y-2 border-t border-[var(--color-border)] pt-4">
            <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              Dependencies
            </h4>
            <ul className="space-y-1.5">
              {task.dependencyIds.map((depId) => {
                const depTask = allTasks.find((item) => item.id === depId);
                if (!depTask) return null;
                const isBlocking = blockingTasks.some((item) => item.id === depId);
                return (
                  <li
                    key={depId}
                    className="flex items-center justify-between rounded-lg bg-[var(--color-surface-muted)] px-3 py-2 text-sm"
                  >
                    <span className="truncate text-[var(--color-text-primary)]">
                      {depTask.title}
                    </span>
                    <Badge variant={isBlocking ? 'danger' : 'success'}>
                      {isBlocking ? 'Blocking' : 'Done'}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <section className="space-y-3 border-t border-[var(--color-border)] pt-4">
          <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            Activity Timeline
          </h4>
          {taskActivities.length === 0 ? (
            <p className="text-xs text-[var(--color-text-muted)]">No activity recorded yet.</p>
          ) : (
            <ol className="space-y-2.5 border-l border-[var(--color-border)] pl-4">
              {taskActivities.map((event) => (
                <li key={event.id} className="relative text-xs">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[21px] top-1 h-2 w-2 rounded-full bg-[var(--color-brand-500)]"
                  />
                  <p className="text-[var(--color-text-primary)]">{event.message}</p>
                  <time className="text-[var(--color-text-muted)]">
                    {new Date(event.timestamp).toLocaleString()}
                  </time>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </Drawer>
  );
}
