import { describe, expect, it } from 'vitest';
import { createId } from './id';

describe('createId', () => {
  it('generates unique identifiers across calls', () => {
    const ids = new Set(Array.from({ length: 100 }, () => createId()));
    expect(ids.size).toBe(100);
  });

  it('prepends a prefix when provided', () => {
    const id = createId('task');
    expect(id.startsWith('task_')).toBe(true);
  });
});
