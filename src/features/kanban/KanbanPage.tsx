import { useMemo, useState } from 'react';
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Plus, SlidersHorizontal } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
import {
  selectActivityItems,
  selectAllProjects,
  selectAllTasks,
  selectBoardColumns,
  selectProjectMap,
} from '@/app/store/selectors';
import { TaskDetailDrawer } from '@/features/tasks/components/TaskDetailDrawer';
import { TaskFormModal } from '@/features/tasks/components/TaskFormModal';
import {
  createActivityEvent,
  createTaskFromForm,
  duplicateTaskEntity,
  parseLabelsInput,
} from '@/features/tasks/lib/taskUtils';
import { activitiesClearedForTask, activityAdded } from '@/features/tasks/store/activitySlice';
import {
  subtaskAdded,
  subtaskDeleted,
  subtaskToggled,
  taskAdded,
  taskDeleted,
  taskMoved,
  taskUpdated,
} from '@/features/tasks/store/tasksSlice';
import { Button, useToast } from '@/shared/components';
import type { Task, TaskStatus } from '@/shared/types';
import type { TaskFormValues } from '@/shared/validation';
import { ColumnConfigModal } from './components/ColumnConfigModal';
import { KanbanCard } from './components/KanbanCard';
import { KanbanColumn } from './components/KanbanColumn';
import { boardReset, columnsReordered, columnUpdated } from './store/boardSlice';

function resolveTargetStatus(
  overId: string,
  allTasks: readonly Task[],
): TaskStatus | null {
  if (overId.startsWith('column:')) {
    return overId.slice('column:'.length) as TaskStatus;
  }
  const overTask = allTasks.find((task) => task.id === overId);
  return overTask ? overTask.status : null;
}

export function KanbanPage() {
  const dispatch = useAppDispatch();
  const { addToast } = useToast();

  const tasks = useAppSelector(selectAllTasks);
  const projects = useAppSelector(selectAllProjects);
  const projectMap = useAppSelector(selectProjectMap);
  const activities = useAppSelector(selectActivityItems);
  const columns = useAppSelector(selectBoardColumns);

  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [quickAddStatus, setQuickAddStatus] = useState<TaskStatus>('todo');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const visibleColumns = useMemo(
    () => columns.filter((column) => column.isVisible),
    [columns],
  );

  const tasksByStatus = useMemo(() => {
    const grouped = new Map<TaskStatus, Task[]>();
    for (const column of columns) {
      grouped.set(column.status, []);
    }
    for (const task of tasks) {
      const bucket = grouped.get(task.status);
      if (bucket) {
        bucket.push(task);
      }
    }
    return grouped;
  }, [columns, tasks]);

  const activeDragTask = useMemo(
    () => tasks.find((task) => task.id === activeDragId) ?? null,
    [tasks, activeDragId],
  );

  const detailTask = useMemo(
    () => tasks.find((task) => task.id === detailTaskId) ?? null,
    [tasks, detailTaskId],
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragId(null);

    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const draggedTask = tasks.find((task) => task.id === activeId);
    if (!draggedTask) return;

    const targetStatus = resolveTargetStatus(overId, tasks);
    if (!targetStatus) return;

    const targetColumnTasks = (tasksByStatus.get(targetStatus) ?? []).filter(
      (task) => task.id !== activeId,
    );
    const overIndex = targetColumnTasks.findIndex((task) => task.id === overId);
    const targetOrder = overIndex >= 0 ? overIndex : targetColumnTasks.length;

    if (draggedTask.status === targetStatus && draggedTask.order === targetOrder) {
      return;
    }

    dispatch(
      taskMoved({
        taskId: activeId,
        targetStatus,
        targetOrder,
      }),
    );

    if (draggedTask.status !== targetStatus) {
      const targetColumn = columns.find((col) => col.status === targetStatus);
      dispatch(
        activityAdded(
          createActivityEvent(
            activeId,
            'status_changed',
            `Moved to "${targetColumn?.title ?? targetStatus}"`,
          ),
        ),
      );

      if (
        targetColumn?.wipLimit !== null &&
        targetColumn?.wipLimit !== undefined &&
        targetColumnTasks.length + 1 > targetColumn.wipLimit
      ) {
        addToast({
          title: `WIP limit exceeded in ${targetColumn.title}`,
          description: `Column now has ${String(targetColumnTasks.length + 1)} of ${String(targetColumn.wipLimit)} tasks.`,
          variant: 'warning',
        });
      }
    }
  };

  const handleOpenQuickAdd = (status: TaskStatus) => {
    setEditingTask(null);
    setQuickAddStatus(status);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (values: TaskFormValues) => {
    if (editingTask) {
      const title = values.title.trim();
      dispatch(
        taskUpdated({
          id: editingTask.id,
          changes: {
            projectId: values.projectId || null,
            title,
            description: values.description,
            priority: values.priority,
            status: values.status,
            labels: parseLabelsInput(values.labelsInput),
            dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : null,
            reminderAt: values.reminderAt ? new Date(values.reminderAt).toISOString() : null,
            dependencyIds: Array.from(new Set(values.dependencyIds)),
          },
        }),
      );
      dispatch(activityAdded(createActivityEvent(editingTask.id, 'updated', `Updated task "${title}"`)));
      addToast({ title: 'Task updated', variant: 'success' });
      return;
    }

    const { task, activity } = createTaskFromForm(values, tasks.length);
    dispatch(taskAdded(task));
    dispatch(activityAdded(activity));
    addToast({ title: 'Task created', description: task.title, variant: 'success' });
  };

  return (
    <div className="flex h-full flex-col space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
            Kanban Board
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Drag cards with pointer or keyboard (Space to pick up, arrows to move, Space to drop).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            leftIcon={<SlidersHorizontal className="h-4 w-4" aria-hidden="true" />}
            onClick={() => {
              setIsConfigOpen(true);
            }}
          >
            Columns
          </Button>
          <Button
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => {
              handleOpenQuickAdd('todo');
            }}
          >
            New Task
          </Button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => {
          setActiveDragId(null);
        }}
        accessibility={{
          announcements: {
            onDragStart: ({ active }) => {
              const task = tasks.find((item) => item.id === String(active.id));
              return task ? `Picked up task ${task.title}.` : 'Picked up task.';
            },
            onDragOver: ({ over }) => {
              if (!over) return 'No drop target selected.';
              const status = resolveTargetStatus(String(over.id), tasks);
              const column = columns.find((col) => col.status === status);
              return column ? `Over ${column.title} column.` : 'Over drop area.';
            },
            onDragEnd: ({ active, over }) => {
              const task = tasks.find((item) => item.id === String(active.id));
              if (!over) return `Cancelled moving ${task?.title ?? 'task'}.`;
              const status = resolveTargetStatus(String(over.id), tasks);
              const column = columns.find((col) => col.status === status);
              return `Dropped ${task?.title ?? 'task'} into ${column?.title ?? 'column'}.`;
            },
            onDragCancel: () => 'Drag cancelled.',
          },
        }}
      >
        <div className="flex flex-1 gap-4 overflow-x-auto pb-4">
          {visibleColumns.map((column) => (
            <KanbanColumn
              key={column.status}
              column={column}
              tasks={tasksByStatus.get(column.status) ?? []}
              allTasks={tasks}
              projectMap={projectMap}
              onQuickAdd={handleOpenQuickAdd}
              onOpenDetail={(taskId) => {
                setDetailTaskId(taskId);
              }}
            />
          ))}
        </div>

        <DragOverlay>
          {activeDragTask ? (
            <KanbanCard
              task={activeDragTask}
              allTasks={tasks}
              project={
                activeDragTask.projectId
                  ? projectMap.get(activeDragTask.projectId)
                  : undefined
              }
              isOverlay
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      <ColumnConfigModal
        isOpen={isConfigOpen}
        onClose={() => {
          setIsConfigOpen(false);
        }}
        columns={columns}
        onUpdateColumn={(status, changes) => {
          dispatch(columnUpdated({ status, changes }));
        }}
        onReorderColumns={(order) => {
          dispatch(columnsReordered(order));
        }}
        onReset={() => {
          dispatch(boardReset());
          addToast({ title: 'Board columns reset to defaults', variant: 'info' });
        }}
      />

      <TaskFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
        }}
        onSubmit={handleFormSubmit}
        initialTask={editingTask}
        defaultStatus={quickAddStatus}
        projects={projects}
        allTasks={tasks}
      />

      <TaskDetailDrawer
        task={detailTask}
        allTasks={tasks}
        project={detailTask?.projectId ? projectMap.get(detailTask.projectId) : undefined}
        activities={activities}
        onClose={() => {
          setDetailTaskId(null);
        }}
        onEdit={(task) => {
          setDetailTaskId(null);
          setEditingTask(task);
          setIsFormOpen(true);
        }}
        onDuplicate={(taskId) => {
          const source = tasks.find((task) => task.id === taskId);
          if (!source) return;
          const { task, activity } = duplicateTaskEntity(source, tasks.length);
          dispatch(taskAdded(task));
          dispatch(activityAdded(activity));
          addToast({ title: 'Task duplicated', description: task.title, variant: 'info' });
        }}
        onDelete={(taskId) => {
          dispatch(taskDeleted(taskId));
          dispatch(activitiesClearedForTask(taskId));
          addToast({ title: 'Task deleted', variant: 'warning' });
        }}
        onAddSubtask={(taskId, title) => {
          dispatch(subtaskAdded({ taskId, title }));
          dispatch(
            activityAdded(createActivityEvent(taskId, 'subtask_added', `Added subtask "${title}"`)),
          );
        }}
        onToggleSubtask={(taskId, subtaskId) => {
          dispatch(subtaskToggled({ taskId, subtaskId }));
        }}
        onDeleteSubtask={(taskId, subtaskId) => {
          dispatch(subtaskDeleted({ taskId, subtaskId }));
        }}
      />
    </div>
  );
}
