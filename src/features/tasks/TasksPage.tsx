import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCheck, Plus, Trash2, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
import {
  selectActivityItems,
  selectAllProjects,
  selectAllTasks,
  selectProjectMap,
} from '@/app/store/selectors';
import { TaskFilterBar } from '@/features/filters/components/TaskFilterBar';
import { useSavedFilters } from '@/features/filters/hooks/useSavedFilters';
import {
  applyTaskFiltersAndSort,
  countActiveFilters,
  DEFAULT_FILTER_STATE,
  getAvailableLabels,
  type TaskFilterState,
} from '@/features/filters/lib/filterEngine';
import { Button, EmptyState, Select, useToast } from '@/shared/components';
import type { Task, TaskPriority } from '@/shared/types';
import type { TaskFormValues } from '@/shared/validation';
import { TaskDetailDrawer } from './components/TaskDetailDrawer';
import { TaskFormModal } from './components/TaskFormModal';
import { TaskRow } from './components/TaskRow';
import {
  createActivityEvent,
  createTaskFromForm,
  duplicateTaskEntity,
  parseLabelsInput,
} from './lib/taskUtils';
import { activitiesClearedForTask, activityAdded } from './store/activitySlice';
import {
  bulkDeleted,
  bulkPriorityUpdated,
  bulkStatusUpdated,
  subtaskAdded,
  subtaskDeleted,
  subtaskToggled,
  taskAdded,
  taskDeleted,
  taskStatusToggled,
  taskUpdated,
} from './store/tasksSlice';

export function TasksPage() {
  const dispatch = useAppDispatch();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const tasks = useAppSelector(selectAllTasks);
  const projects = useAppSelector(selectAllProjects);
  const projectMap = useAppSelector(selectProjectMap);
  const activities = useAppSelector(selectActivityItems);

  const { presets, savePreset, deletePreset } = useSavedFilters();

  const initialProjectParam = searchParams.get('project') ?? '';
  const [filters, setFilters] = useState<TaskFilterState>(() => ({
    ...DEFAULT_FILTER_STATE,
    projectId: initialProjectParam,
  }));

  const [selectedIds, setSelectedIds] = useState<readonly string[]>([]);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const availableLabels = useMemo(() => getAvailableLabels(tasks), [tasks]);
  const filteredTasks = useMemo(
    () => applyTaskFiltersAndSort(tasks, filters),
    [tasks, filters],
  );
  const activeFilterCount = countActiveFilters(filters);

  const activeTask = useMemo(
    () => tasks.find((task) => task.id === activeTaskId) ?? null,
    [tasks, activeTaskId],
  );

  const handleFiltersChange = (next: TaskFilterState) => {
    setFilters(next);
    if (next.projectId !== (searchParams.get('project') ?? '')) {
      const updated = new URLSearchParams(searchParams);
      if (next.projectId) {
        updated.set('project', next.projectId);
      } else {
        updated.delete('project');
      }
      setSearchParams(updated, { replace: true });
    }
  };

  const handleClearFilters = () => {
    setFilters(DEFAULT_FILTER_STATE);
    if (searchParams.has('project')) {
      const updated = new URLSearchParams(searchParams);
      updated.delete('project');
      setSearchParams(updated, { replace: true });
    }
  };

  const handleOpenCreate = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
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

  const handleToggleComplete = (taskId: string) => {
    const target = tasks.find((task) => task.id === taskId);
    if (!target) return;

    const nextLabel = target.status === 'completed' ? 'Todo' : 'Completed';
    dispatch(taskStatusToggled(taskId));
    dispatch(
      activityAdded(createActivityEvent(taskId, 'status_changed', `Marked status as ${nextLabel}`)),
    );
  };

  const handleDuplicate = (taskId: string) => {
    const source = tasks.find((task) => task.id === taskId);
    if (!source) return;

    const { task, activity } = duplicateTaskEntity(source, tasks.length);
    dispatch(taskAdded(task));
    dispatch(activityAdded(activity));
    addToast({ title: 'Task duplicated', description: task.title, variant: 'info' });
  };

  const handleDelete = (taskId: string) => {
    dispatch(taskDeleted(taskId));
    dispatch(activitiesClearedForTask(taskId));
    setSelectedIds((current) => current.filter((id) => id !== taskId));
    if (activeTaskId === taskId) setActiveTaskId(null);
    addToast({ title: 'Task deleted', variant: 'warning' });
  };

  const handleAddSubtask = (taskId: string, title: string) => {
    dispatch(subtaskAdded({ taskId, title }));
    dispatch(activityAdded(createActivityEvent(taskId, 'subtask_added', `Added subtask "${title}"`)));
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    dispatch(subtaskToggled({ taskId, subtaskId }));
  };

  const handleDeleteSubtask = (taskId: string, subtaskId: string) => {
    dispatch(subtaskDeleted({ taskId, subtaskId }));
  };

  const handleToggleSelect = (taskId: string) => {
    setSelectedIds((current) =>
      current.includes(taskId) ? current.filter((id) => id !== taskId) : [...current, taskId],
    );
  };

  const handleBulkComplete = () => {
    dispatch(bulkStatusUpdated({ ids: selectedIds, status: 'completed' }));
    addToast({
      title: `Completed ${String(selectedIds.length)} task${selectedIds.length === 1 ? '' : 's'}`,
      variant: 'success',
    });
    setSelectedIds([]);
  };

  const handleBulkPriority = (priority: TaskPriority) => {
    dispatch(bulkPriorityUpdated({ ids: selectedIds, priority }));
    addToast({
      title: `Updated priority to ${priority}`,
      description: `${String(selectedIds.length)} task${selectedIds.length === 1 ? '' : 's'} updated.`,
      variant: 'info',
    });
    setSelectedIds([]);
  };

  const handleBulkDelete = () => {
    dispatch(bulkDeleted(selectedIds));
    for (const id of selectedIds) {
      dispatch(activitiesClearedForTask(id));
    }
    addToast({
      title: `Deleted ${String(selectedIds.length)} task${selectedIds.length === 1 ? '' : 's'}`,
      variant: 'warning',
    });
    setSelectedIds([]);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
            Tasks
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Showing {filteredTasks.length} of {tasks.length} task{tasks.length === 1 ? '' : 's'}.
          </p>
        </div>

        <Button
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={handleOpenCreate}
        >
          New Task
        </Button>
      </div>

      <TaskFilterBar
        filters={filters}
        onChange={handleFiltersChange}
        onClearAll={handleClearFilters}
        projects={projects}
        availableLabels={availableLabels}
        presets={presets}
        onSavePreset={(name) => {
          savePreset(name, filters);
          addToast({ title: 'Filter view saved', description: name, variant: 'success' });
        }}
        onApplyPreset={(preset) => {
          handleFiltersChange(preset.filters);
        }}
        onDeletePreset={(id) => {
          deletePreset(id);
          addToast({ title: 'Filter preset deleted', variant: 'info' });
        }}
      />

      {selectedIds.length > 0 ? (
        <div
          role="region"
          aria-label="Bulk task actions"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-brand-200)] bg-[var(--color-brand-50)] px-4 py-2.5 dark:border-[var(--color-brand-500)]/40 dark:bg-[var(--color-brand-500)]/15"
        >
          <span className="text-sm font-medium text-[var(--color-brand-700)] dark:text-[var(--color-brand-200)]">
            {selectedIds.length} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-36">
              <Select
                aria-label="Bulk set priority"
                defaultValue=""
                placeholder="Set priority…"
                options={[
                  { value: 'critical', label: 'Critical' },
                  { value: 'high', label: 'High' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'low', label: 'Low' },
                ]}
                onChange={(event) => {
                  const value = event.target.value;
                  if (
                    value === 'critical' ||
                    value === 'high' ||
                    value === 'medium' ||
                    value === 'low'
                  ) {
                    handleBulkPriority(value);
                  }
                }}
              />
            </div>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<CheckCheck className="h-4 w-4" aria-hidden="true" />}
              onClick={handleBulkComplete}
            >
              Complete
            </Button>
            <Button
              size="sm"
              variant="danger"
              leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
              onClick={handleBulkDelete}
            >
              Delete
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Clear selection"
              onClick={() => {
                setSelectedIds([]);
              }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : null}

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          description="Create your first task to start organizing work with subtasks, due dates, and dependencies."
          action={
            <Button
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={handleOpenCreate}
            >
              Create Task
            </Button>
          }
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          title="No matching tasks"
          description="No tasks match your current search and filter criteria."
          action={
            activeFilterCount > 0 ? (
              <Button variant="outline" onClick={handleClearFilters}>
                Clear all filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              allTasks={tasks}
              project={task.projectId ? projectMap.get(task.projectId) : undefined}
              isSelected={selectedIds.includes(task.id)}
              onToggleSelect={handleToggleSelect}
              onToggleComplete={handleToggleComplete}
              onOpenDetail={(id) => {
                setActiveTaskId(id);
              }}
              onEdit={handleOpenEdit}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <TaskFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
        }}
        onSubmit={handleFormSubmit}
        initialTask={editingTask}
        defaultProjectId={filters.projectId || null}
        projects={projects}
        allTasks={tasks}
      />

      <TaskDetailDrawer
        task={activeTask}
        allTasks={tasks}
        project={activeTask?.projectId ? projectMap.get(activeTask.projectId) : undefined}
        activities={activities}
        onClose={() => {
          setActiveTaskId(null);
        }}
        onEdit={(task) => {
          setActiveTaskId(null);
          handleOpenEdit(task);
        }}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
        onAddSubtask={handleAddSubtask}
        onToggleSubtask={handleToggleSubtask}
        onDeleteSubtask={handleDeleteSubtask}
      />
    </div>
  );
}
