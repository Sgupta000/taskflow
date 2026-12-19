import type { ReactNode } from 'react';
import { Card, CardContent } from '@/shared/components';
import { cn } from '@/shared/lib';

export interface StatCardProps {
  readonly label: string;
  readonly value: number | string;
  readonly helperText: string;
  readonly icon: ReactNode;
  readonly tone?: 'brand' | 'success' | 'warning' | 'danger';
}

const TONE_CLASSES = {
  brand: 'bg-[var(--color-brand-50)] text-[var(--color-brand-600)] dark:bg-[var(--color-brand-500)]/15 dark:text-[var(--color-brand-200)]',
  success: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  warning: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  danger: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400',
} as const;

export function StatCard({
  label,
  value,
  helperText,
  icon,
  tone = 'brand',
}: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--color-text-secondary)]">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">
            {value}
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">{helperText}</p>
        </div>
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', TONE_CLASSES[tone])}>
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}
