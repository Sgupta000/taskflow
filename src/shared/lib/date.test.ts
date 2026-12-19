import { describe, expect, it } from 'vitest';
import { formatShortDate, isOverdue } from './date';

describe('date utilities', () => {
  const reference = new Date('2026-12-19T12:00:00.000Z');

  describe('isOverdue', () => {
    it('returns false when dueDate is null or invalid', () => {
      expect(isOverdue(null, reference)).toBe(false);
      expect(isOverdue('not-a-date', reference)).toBe(false);
    });

    it('returns true when dueDate is strictly before the reference date', () => {
      expect(isOverdue('2026-12-18T23:59:59.000Z', reference)).toBe(true);
    });

    it('returns false when dueDate is equal to or after the reference date', () => {
      expect(isOverdue('2026-12-19T12:00:00.000Z', reference)).toBe(false);
      expect(isOverdue('2026-12-20T00:00:00.000Z', reference)).toBe(false);
    });
  });

  describe('formatShortDate', () => {
    it('returns an empty string for null or invalid dates', () => {
      expect(formatShortDate(null)).toBe('');
      expect(formatShortDate('invalid')).toBe('');
    });

    it('formats valid ISO strings concisely', () => {
      expect(formatShortDate('2026-12-19T12:00:00.000Z', 'en-US')).toBe('Dec 19, 2026');
    });
  });
});
