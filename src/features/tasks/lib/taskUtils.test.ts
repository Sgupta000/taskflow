import { describe, expect, it } from 'vitest';
import type { Task } from '@/shared/types';
import {
  duplicateTaskEntity,
  getBlockingTasks,
  getSubtaskProgress,
  hasDependencyCycle,
  parseLabelsInput,
} from './taskUtils';

function makeTask(id: string, dependencyIds: string[] = [], status: Task['status'] = 'todo'): Task {
  return {
    id,
    projectId: null,
    title: `Task ${id}`,
    description: '',
    priority: 'medium',
    status,
    labels: ['core'],
    dueDate: null,
    reminderAt: null,
    subtasks: [],
    dependencyIds,
    order: 0,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    completedAt: status === 'completed' ? '2026-12-02T00:00:00.000Z' : null,
  };
}

describe('taskUtils', () => {
  describe('parseLabelsInput', () => {
    it('trims, drops empty tokens, and deduplicates case-insensitively', () => {
      expect(parseLabelsInput(' Frontend, api, , frontend, UI ')).toEqual([
        'Frontend',
        'api',
        'UI',
      ]);
    });
  });

  describe('getSubtaskProgress', () => {
    it('returns zeros when there are no subtasks', () => {
      expect(getSubtaskProgress([])).toEqual({ completed: 0, total: 0, percent: 0 });
    });

    it('calculates completion percentage accurately', () => {
      expect(
        getSubtaskProgress([
          { id: '1', title: 'A', isCompleted: true, order: 0 },
          { id: '2', title: 'B', isCompleted: false, order: 1 },
          { id: '3', title: 'C', isCompleted: true, order: 2 },
        ]),
      ).toEqual({ completed: 2, total: 3, percent: 67 });
    });
  });

  describe('hasDependencyCycle', () => {
    it('detects self-dependency', () => {
      const tasks = [makeTask('a')];
      expect(hasDependencyCycle(tasks, 'a', 'a')).toBe(true);
    });

    it('detects direct and transitive cycles', () => {
      const tasks = [makeTask('a', ['b']), makeTask('b', ['c']), makeTask('c')];
      // Making 'c' depend on 'a' closes c -> a -> b -> c
      expect(hasDependencyCycle(tasks, 'c', 'a')).toBe(true);
      // Making 'c' depend on 'b' closes c -> b -> c
      expect(hasDependencyCycle(tasks, 'c', 'b')).toBe(true);
    });

    it('allows valid diamond DAG dependencies without false positives', () => {
      const tasks = [makeTask('a', ['b', 'c']), makeTask('b', ['d']), makeTask('c', ['d']), makeTask('d')];
      expect(hasDependencyCycle(tasks, 'a', 'd')).toBe(false);
    });
  });

  describe('getBlockingTasks', () => {
    it('returns only incomplete dependencies', () => {
      const tasks = [
        makeTask('done', [], 'completed'),
        makeTask('open', [], 'in_progress'),
        makeTask('blocked', ['done', 'open']),
      ];
      const blocked = tasks[2];
      if (!blocked) throw new Error('Expected blocked task');
      expect(getBlockingTasks(blocked, tasks).map((t) => t.id)).toEqual(['open']);
    });
  });

  describe('duplicateTaskEntity', () => {
    it('deep-clones subtasks with fresh IDs and resets completion state', () => {
      const source: Task = {
        ...makeTask('src', [], 'completed'),
        title: 'Ship v1',
        subtasks: [{ id: 'sub_old', title: 'Deploy', isCompleted: true, order: 0 }],
      };

      const { task: copy, activity } = duplicateTaskEntity(source, 5);

      expect(copy.id).not.toBe(source.id);
      expect(copy.title).toBe('Ship v1 (Copy)');
      expect(copy.status).toBe('todo');
      expect(copy.completedAt).toBeNull();
      expect(copy.subtasks[0]?.id).not.toBe('sub_old');
      expect(copy.subtasks[0]?.isCompleted).toBe(false);
      expect(activity.type).toBe('duplicated');
    });
  });
});
