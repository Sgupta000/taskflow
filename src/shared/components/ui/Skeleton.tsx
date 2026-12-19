import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/lib';

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-md bg-[var(--color-surface-subtle)]', className)}
      {...props}
    />
  );
}

export function CardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading card"
      className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
    >
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-7 w-1/2" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  );
}

export function TableRowSkeleton({ columns = 4 }: { readonly columns?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading row"
      className="flex items-center gap-4 border-b border-[var(--color-border)] py-3"
    >
      {Array.from({ length: columns }).map((_, index) => (
        <Skeleton key={index} className={cn('h-4', index === 0 ? 'flex-1' : 'w-24')} />
      ))}
    </div>
  );
}
