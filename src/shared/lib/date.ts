import type { ISODateString } from '@/shared/types';

/**
 * Returns the current UTC timestamp in ISO-8601 format.
 */
export function nowIso(): ISODateString {
  return new Date().toISOString();
}

/**
 * Determines whether a task due date is strictly in the past relative to `referenceDate`.
 * Tasks without a due date are never overdue.
 */
export function isOverdue(
  dueDate: ISODateString | null,
  referenceDate: Date = new Date(),
): boolean {
  if (!dueDate) {
    return false;
  }

  const parsedDue = new Date(dueDate);
  if (Number.isNaN(parsedDue.getTime())) {
    return false;
  }

  return parsedDue.getTime() < referenceDate.getTime();
}

/**
 * Formats an ISO date string into a concise, locale-aware date label.
 * Returns an empty string for null or invalid dates.
 */
export function formatShortDate(isoDate: ISODateString | null, locale = 'en-US'): string {
  if (!isoDate) {
    return '';
  }

  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}
