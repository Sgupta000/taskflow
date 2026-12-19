import { describe, expect, it } from 'vitest';
import { projectFormSchema, taskFormSchema } from './schemas';

describe('validation schemas', () => {
  describe('taskFormSchema', () => {
    it('accepts a valid task payload', () => {
      const result = taskFormSchema.safeParse({
        title: 'Write architecture docs',
        description: 'Document folder boundaries and state flow.',
        priority: 'high',
        status: 'in_progress',
        projectId: 'proj_1',
        labelsInput: 'docs, architecture',
        dueDate: '2026-12-30',
        reminderAt: '2026-12-29T09:00',
        dependencyIds: ['task_a'],
      });

      expect(result.success).toBe(true);
    });

    it('rejects whitespace-only titles and invalid dates', () => {
      const result = taskFormSchema.safeParse({
        title: '   ',
        description: '',
        priority: 'medium',
        status: 'todo',
        projectId: null,
        labelsInput: '',
        dueDate: 'not-a-date',
        reminderAt: '',
        dependencyIds: [],
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        const fieldErrors = result.error.flatten().fieldErrors;
        expect(fieldErrors.title).toBeDefined();
        expect(fieldErrors.dueDate).toBeDefined();
      }
    });
  });

  describe('projectFormSchema', () => {
    it('rejects non-hex colors', () => {
      const result = projectFormSchema.safeParse({
        name: 'Launch',
        description: '',
        color: 'indigo',
      });

      expect(result.success).toBe(false);
    });

    it('accepts valid hex colors', () => {
      const result = projectFormSchema.safeParse({
        name: 'Launch',
        description: 'Release milestone',
        color: '#6366f1',
      });

      expect(result.success).toBe(true);
    });
  });
});
