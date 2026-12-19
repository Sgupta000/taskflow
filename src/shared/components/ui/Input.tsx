import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/shared/lib';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label?: string;
  readonly helperText?: string;
  readonly error?: string;
  readonly leftIcon?: ReactNode;
  readonly rightElement?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, helperText, error, leftIcon, rightElement, id, className, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const describedBy = [error ? errorId : null, helperText && !error ? helperId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[var(--color-text-primary)]"
        >
          {label}
        </label>
      ) : null}

      <div className="relative flex items-center">
        {leftIcon ? (
          <span className="pointer-events-none absolute left-3 text-[var(--color-text-muted)]">
            {leftIcon}
          </span>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={cn(
            'h-9 w-full rounded-lg border bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]',
            'placeholder:text-[var(--color-text-muted)] transition-colors',
            'focus-visible:border-[var(--color-brand-500)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--color-brand-500)]/30',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error
              ? 'border-red-500 focus-visible:border-red-500 focus-visible:outline-red-500/30'
              : 'border-[var(--color-border-strong)]',
            leftIcon ? 'pl-9' : undefined,
            rightElement ? 'pr-9' : undefined,
            className,
          )}
          {...props}
        />
        {rightElement ? <span className="absolute right-2.5 flex items-center">{rightElement}</span> : null}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-[var(--color-text-muted)]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
});
