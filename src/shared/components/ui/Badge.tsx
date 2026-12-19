import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/lib';
import type { TaskPriority, TaskStatus } from '@/shared/types';

export type BadgeVariant = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  readonly variant?: BadgeVariant;
  readonly dot?: boolean;
}

const VARIANT_STYLES: Record<BadgeVariant, { container: string; dot: string }> = {
  neutral: {
    container: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    dot: 'bg-slate-500',
  },
  brand: {
    container:
      'bg-[var(--color-brand-50)] text-[var(--color-brand-700)] dark:bg-[var(--color-brand-500)]/15 dark:text-[var(--color-brand-200)]',
    dot: 'bg-[var(--color-brand-500)]',
  },
  success: {
    container: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  warning: {
    container: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  danger: {
    container: 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300',
    dot: 'bg-red-500',
  },
  info: {
    container: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
    dot: 'bg-sky-500',
  },
};

export function Badge({
  variant = 'neutral',
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  const styles = VARIANT_STYLES[variant];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        styles.container,
        className,
      )}
      {...props}
    >
      {dot ? (
        <span className={cn('h-1.5 w-1.5 rounded-full', styles.dot)} aria-hidden="true" />
      ) : null}
      {children}
    </span>
  );
}

const PRIORITY_META: Record<TaskPriority, { label: string; variant: BadgeVariant }> = {
  critical: { label: 'Critical', variant: 'danger' },
  high: { label: 'High', variant: 'warning' },
  medium: { label: 'Medium', variant: 'info' },
  low: { label: 'Low', variant: 'neutral' },
};

const STATUS_META: Record<TaskStatus, { label: string; variant: BadgeVariant }> = {
  backlog: { label: 'Backlog', variant: 'neutral' },
  todo: { label: 'Todo', variant: 'info' },
  in_progress: { label: 'In Progress', variant: 'brand' },
  in_review: { label: 'In Review', variant: 'warning' },
  completed: { label: 'Completed', variant: 'success' },
};

export function PriorityBadge({ priority }: { readonly priority: TaskPriority }) {
  const meta = PRIORITY_META[priority];
  return (
    <Badge variant={meta.variant} dot>
      {meta.label}
    </Badge>
  );
}

export function StatusBadge({ status }: { readonly status: TaskStatus }) {
  const meta = STATUS_META[status];
  return (
    <Badge variant={meta.variant} dot>
      {meta.label}
    </Badge>
  );
}
