import { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input, Modal, Select, type SelectOption } from '@/shared/components';
import type { Project, Task, TaskStatus } from '@/shared/types';
import { taskFormSchema, type TaskFormValues } from '@/shared/validation';
import {
  hasDependencyCycle,
  toDateInputValue,
  toDateTimeLocalValue,
} from '@/features/tasks/lib/taskUtils';
import { RichTextEditor } from './RichTextEditor';

const PRIORITY_OPTIONS: readonly SelectOption[] = [
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const STATUS_OPTIONS: readonly SelectOption[] = [
  { value: 'backlog', label: 'Backlog' },
  { value: 'todo', label: 'Todo' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'in_review', label: 'In Review' },
  { value: 'completed', label: 'Completed' },
];

export interface TaskFormModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSubmit: (values: TaskFormValues) => void;
  readonly initialTask?: Task | null;
  readonly defaultStatus?: TaskStatus;
  readonly defaultProjectId?: string | null;
  readonly projects: readonly Project[];
  readonly allTasks: readonly Task[];
}

function buildDefaultValues(
  initialTask?: Task | null,
  defaultStatus: TaskStatus = 'todo',
  defaultProjectId: string | null = null,
): TaskFormValues {
  if (initialTask) {
    return {
      title: initialTask.title,
      description: initialTask.description,
      priority: initialTask.priority,
      status: initialTask.status,
      projectId: initialTask.projectId,
      labelsInput: initialTask.labels.join(', '),
      dueDate: toDateInputValue(initialTask.dueDate),
      reminderAt: toDateTimeLocalValue(initialTask.reminderAt),
      dependencyIds: [...initialTask.dependencyIds],
    };
  }

  return {
    title: '',
    description: '',
    priority: 'medium',
    status: defaultStatus,
    projectId: defaultProjectId,
    labelsInput: '',
    dueDate: '',
    reminderAt: '',
    dependencyIds: [],
  };
}

export function TaskFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialTask = null,
  defaultStatus = 'todo',
  defaultProjectId = null,
  projects,
  allTasks,
}: TaskFormModalProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: buildDefaultValues(initialTask, defaultStatus, defaultProjectId),
  });

  useEffect(() => {
    if (isOpen) {
      reset(buildDefaultValues(initialTask, defaultStatus, defaultProjectId));
    }
  }, [isOpen, initialTask, defaultStatus, defaultProjectId, reset]);

  const projectOptions = useMemo<SelectOption[]>(
    () => [
      { value: '', label: 'No project' },
      ...projects.filter((project) => !project.isArchived).map((project) => ({
        value: project.id,
        label: project.name,
      })),
    ],
    [projects],
  );

  // Exclude self and any task that would introduce a circular dependency chain.
  const eligibleDependencies = useMemo(() => {
    return allTasks.filter((candidate) => {
      if (!initialTask) return true;
      return !hasDependencyCycle(allTasks, initialTask.id, candidate.id);
    });
  }, [allTasks, initialTask]);

  const selectedDependencyIds = watch('dependencyIds');

  const toggleDependency = (dependencyId: string) => {
    const exists = selectedDependencyIds.includes(dependencyId);
    const next = exists
      ? selectedDependencyIds.filter((id) => id !== dependencyId)
      : [...selectedDependencyIds, dependencyId];
    setValue('dependencyIds', next, { shouldDirty: true });
  };

  const isEditing = Boolean(initialTask);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Task' : 'Create Task'}
      description={
        isEditing
          ? 'Update task details, scheduling, labels, and dependencies.'
          : 'Add a new task to your workspace.'
      }
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="task-form" isLoading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Create Task'}
          </Button>
        </>
      }
    >
      <form
        id="task-form"
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          void handleSubmit((values) => {
            onSubmit({
              ...values,
              projectId: values.projectId ? values.projectId : null,
            });
            onClose();
          })(event);
        }}
      >
        <Input
          label="Title"
          placeholder="e.g., Implement OAuth token refresh"
          error={errors.title?.message}
          {...register('title')}
        />

        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <RichTextEditor
              label="Description"
              value={field.value}
              onChange={field.onChange}
              error={errors.description?.message}
            />
          )}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select
            label="Priority"
            options={PRIORITY_OPTIONS}
            error={errors.priority?.message}
            {...register('priority')}
          />
          <Select
            label="Status"
            options={STATUS_OPTIONS}
            error={errors.status?.message}
            {...register('status')}
          />
          <Select
            label="Project"
            options={projectOptions}
            error={errors.projectId?.message}
            {...register('projectId')}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Due Date"
            type="date"
            error={errors.dueDate?.message}
            {...register('dueDate')}
          />
          <Input
            label="Reminder"
            type="datetime-local"
            error={errors.reminderAt?.message}
            {...register('reminderAt')}
          />
        </div>

        <Input
          label="Labels"
          placeholder="frontend, auth, sprint-12"
          helperText="Separate multiple labels with commas."
          error={errors.labelsInput?.message}
          {...register('labelsInput')}
        />

        {eligibleDependencies.length > 0 ? (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-[var(--color-text-primary)]">
              Blocked by (dependencies)
            </legend>
            <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-2.5">
              {eligibleDependencies.map((task) => {
                const checked = selectedDependencyIds.includes(task.id);
                return (
                  <label
                    key={task.id}
                    className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        toggleDependency(task.id);
                      }}
                      className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-brand-600)]"
                    />
                    <span className="truncate">{task.title}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ) : null}
      </form>
    </Modal>
  );
}
