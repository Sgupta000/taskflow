import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input, Modal, Textarea } from '@/shared/components';
import { cn } from '@/shared/lib';
import type { Project } from '@/shared/types';
import { projectFormSchema, type ProjectFormValues } from '@/shared/validation';
import { PROJECT_COLORS } from '@/features/projects/lib/projectUtils';

export interface ProjectFormModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSubmit: (values: ProjectFormValues) => void;
  readonly initialProject?: Project | null;
}

export function ProjectFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialProject = null,
}: ProjectFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: initialProject?.name ?? '',
      description: initialProject?.description ?? '',
      color: initialProject?.color ?? PROJECT_COLORS[0],
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        name: initialProject?.name ?? '',
        description: initialProject?.description ?? '',
        color: initialProject?.color ?? PROJECT_COLORS[0],
      });
    }
  }, [isOpen, initialProject, reset]);

  const selectedColor = watch('color');
  const isEditing = Boolean(initialProject);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Project' : 'Create Project'}
      description="Group related tasks and track delivery progress."
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="project-form" isLoading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Create Project'}
          </Button>
        </>
      }
    >
      <form
        id="project-form"
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          void handleSubmit((values) => {
            onSubmit(values);
            onClose();
          })(event);
        }}
      >
        <Input
          label="Project name"
          placeholder="e.g., Q1 Platform Launch"
          error={errors.name?.message}
          {...register('name')}
        />

        <Textarea
          label="Description"
          placeholder="What is the goal of this project?"
          error={errors.description?.message}
          {...register('description')}
        />

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-[var(--color-text-primary)]">Color</legend>
          <div className="flex flex-wrap gap-2">
            {PROJECT_COLORS.map((color) => {
              const isSelected = selectedColor.toLowerCase() === color.toLowerCase();
              return (
                <button
                  key={color}
                  type="button"
                  aria-label={`Select color ${color}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setValue('color', color, { shouldValidate: true, shouldDirty: true });
                  }}
                  style={{ backgroundColor: color }}
                  className={cn(
                    'h-8 w-8 cursor-pointer rounded-full transition-transform hover:scale-105',
                    isSelected &&
                      'ring-2 ring-[var(--color-text-primary)] ring-offset-2 ring-offset-[var(--color-surface)]',
                  )}
                />
              );
            })}
          </div>
          {errors.color?.message ? (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {errors.color.message}
            </p>
          ) : null}
        </fieldset>
      </form>
    </Modal>
  );
}
