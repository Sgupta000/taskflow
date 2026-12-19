import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '@/shared/types';

export const subtaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1, 'Subtask title is required').max(120, 'Max 120 characters'),
  isCompleted: z.boolean(),
  order: z.number().int().min(0),
});

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Task title is required')
    .max(120, 'Title must be 120 characters or fewer'),
  description: z.string().max(5000, 'Description must be 5,000 characters or fewer'),
  priority: z.enum(TASK_PRIORITIES),
  status: z.enum(TASK_STATUSES),
  projectId: z.string().nullable(),
  labelsInput: z.string().max(300, 'Labels input is too long'),
  dueDate: z.string().refine(
    (value) => value === '' || !Number.isNaN(Date.parse(value)),
    'Enter a valid due date',
  ),
  reminderAt: z.string().refine(
    (value) => value === '' || !Number.isNaN(Date.parse(value)),
    'Enter a valid reminder date and time',
  ),
  dependencyIds: z.array(z.string().min(1)),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

export const projectFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Project name is required')
    .max(80, 'Name must be 80 characters or fewer'),
  description: z.string().max(500, 'Description must be 500 characters or fewer'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a valid 6-digit hex code'),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;
