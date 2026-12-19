import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { AlertTriangle, Plus } from 'lucide-react';
import { Button } from '@/shared/components';
import { cn } from '@/shared/lib';
import type { EntityId, Project, Task, TaskStatus } from '@/shared/types';
import type { BoardColumnConfig } from '@/features/kanban/store/boardSlice';
import { KanbanCard } from './KanbanCard';

export interface KanbanColumnProps {
  readonly column: BoardColumnConfig;
  readonly tasks: readonly Task[];
  readonly allTasks: readonly Task[];
  readonly projectMap: ReadonlyMap<EntityId, Project>;
  readonly onQuickAdd: (status: TaskStatus) => void;
  readonly onOpenDetail: (taskId: string) => void;
}

export function KanbanColumn({
  column,
  tasks,
  allTasks,
  projectMap,
  onQuickAdd,
  onOpenDetail,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column:${column.status}`,
    data: {
      type: 'column',
      status: column.status,
    },
  });

  const isOverWipLimit = column.wipLimit !== null && tasks.length > column.wipLimit;

  return (
    <section
      aria-label={`${column.title} column`}
      className={cn(
        'flex h-full min-w-[272px] flex-1 flex-col rounded-2xl border bg-[var(--color-surface-subtle)]/70 p-3 transition-colors dark:bg-[var(--color-surface)]/60',
        isOver
          ? 'border-[var(--color-brand-500)] bg-[var(--color-brand-50)]/50 dark:bg-[var(--color-brand-500)]/10'
          : isOverWipLimit
            ? 'border-amber-400/70'
            : 'border-[var(--color-border)]',
      )}
    >
      <header className="mb-3 flex items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
            {column.title}
          </h3>
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
              isOverWipLimit
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)]',
            )}
          >
            {isOverWipLimit ? (
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            ) : null}
            {tasks.length}
            {column.wipLimit !== null ? `/${String(column.wipLimit)}` : ''}
          </span>
        </div>

        <Button
          variant="ghost"
          size="icon"
          aria-label={`Add task to ${column.title}`}
          onClick={() => {
            onQuickAdd(column.status);
          }}
          className="h-7 w-7"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </Button>
      </header>

      <div ref={setNodeRef} className="flex min-h-[160px] flex-1 flex-col gap-2.5">
        <SortableContext
          items={tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <KanbanCard
              key={task.id}
              task={task}
              allTasks={allTasks}
              project={task.projectId ? projectMap.get(task.projectId) : undefined}
              onOpenDetail={onOpenDetail}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[var(--color-border-strong)] p-4 text-center text-xs text-[var(--color-text-muted)]">
            Drop tasks here
          </div>
        ) : null}
      </div>
    </section>
  );
}
