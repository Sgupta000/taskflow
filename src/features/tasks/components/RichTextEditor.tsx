import { useId, useRef, useState, type ReactNode } from 'react';
import { Bold, Code, Eye, Italic, List, ListTodo, Pencil } from 'lucide-react';
import { cn } from '@/shared/lib';

export interface RichTextEditorProps {
  readonly label?: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly error?: string;
  readonly placeholder?: string;
  readonly rows?: number;
}

/**
 * Renders a safe subset of inline formatting (**bold**, *italic*, `code`) as React nodes.
 * Avoids `dangerouslySetInnerHTML` completely to eliminate XSS risk.
 */
function renderInlineFormatting(text: string, keyPrefix: string): ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, index) => {
    const key = `${keyPrefix}-${String(index)}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={key}
          className="rounded bg-[var(--color-surface-subtle)] px-1 py-0.5 font-mono text-xs"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

export function RichTextPreview({ content }: { readonly content: string }) {
  if (!content.trim()) {
    return (
      <p className="text-sm italic text-[var(--color-text-muted)]">No description provided.</p>
    );
  }

  const lines = content.split('\n');

  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
      {lines.map((line, index) => {
        const key = `line-${String(index)}`;
        if (line.startsWith('- [x] ') || line.startsWith('- [X] ')) {
          return (
            <div key={key} className="flex items-start gap-2">
              <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-emerald-500 bg-emerald-500/15 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                ✓
              </span>
              <span className="line-through opacity-75">
                {renderInlineFormatting(line.slice(6), key)}
              </span>
            </div>
          );
        }
        if (line.startsWith('- [ ] ')) {
          return (
            <div key={key} className="flex items-start gap-2">
              <span className="mt-0.5 inline-block h-4 w-4 shrink-0 rounded border border-[var(--color-border-strong)]" />
              <span>{renderInlineFormatting(line.slice(6), key)}</span>
            </div>
          );
        }
        if (line.startsWith('- ')) {
          return (
            <div key={key} className="flex items-start gap-2 pl-2">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
              <span>{renderInlineFormatting(line.slice(2), key)}</span>
            </div>
          );
        }
        if (!line.trim()) {
          return <div key={key} className="h-1" />;
        }
        return <p key={key}>{renderInlineFormatting(line, key)}</p>;
      })}
    </div>
  );
}

/**
 * Lightweight markdown-style rich text editor with formatting toolbar and safe live preview.
 */
export function RichTextEditor({
  label,
  value,
  onChange,
  error,
  placeholder = 'Write details, acceptance criteria, or paste notes…',
  rows = 5,
}: RichTextEditorProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [mode, setMode] = useState<'write' | 'preview'>('write');

  const applyWrap = (prefix: string, suffix: string, fallbackText: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      onChange(`${value}${prefix}${fallbackText}${suffix}`);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = value.slice(start, end) || fallbackText;
    const nextValue = `${value.slice(0, start)}${prefix}${selected}${suffix}${value.slice(end)}`;
    onChange(nextValue);

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    });
  };

  const applyLinePrefix = (prefix: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      onChange(value ? `${value}\n${prefix}` : prefix);
      return;
    }
    const start = textarea.selectionStart;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const nextValue = `${value.slice(0, lineStart)}${prefix}${value.slice(lineStart)}`;
    onChange(nextValue);

    requestAnimationFrame(() => {
      textarea.focus();
      const cursor = start + prefix.length;
      textarea.setSelectionRange(cursor, cursor);
    });
  };

  const toolbarButtons = [
    {
      label: 'Bold',
      icon: Bold,
      action: () => {
        applyWrap('**', '**', 'bold text');
      },
    },
    {
      label: 'Italic',
      icon: Italic,
      action: () => {
        applyWrap('*', '*', 'italic text');
      },
    },
    {
      label: 'Inline code',
      icon: Code,
      action: () => {
        applyWrap('`', '`', 'code');
      },
    },
    {
      label: 'Bullet list',
      icon: List,
      action: () => {
        applyLinePrefix('- ');
      },
    },
    {
      label: 'Checklist item',
      icon: ListTodo,
      action: () => {
        applyLinePrefix('- [ ] ');
      },
    },
  ];

  return (
    <div className="space-y-1.5">
      {label ? (
        <label htmlFor={id} className="block text-sm font-medium text-[var(--color-text-primary)]">
          {label}
        </label>
      ) : null}

      <div
        className={cn(
          'overflow-hidden rounded-lg border bg-[var(--color-surface)] transition-colors',
          error ? 'border-red-500' : 'border-[var(--color-border-strong)]',
        )}
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2 py-1.5">
          <div className="flex items-center gap-0.5">
            {toolbarButtons.map(({ label: btnLabel, icon: Icon, action }) => (
              <button
                key={btnLabel}
                type="button"
                disabled={mode === 'preview'}
                aria-label={btnLabel}
                title={btnLabel}
                onClick={action}
                className="cursor-pointer rounded p-1.5 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-md bg-[var(--color-surface)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => {
                setMode('write');
              }}
              aria-pressed={mode === 'write'}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 font-medium transition',
                mode === 'write'
                  ? 'bg-[var(--color-brand-50)] text-[var(--color-brand-700)] dark:bg-[var(--color-brand-500)]/20 dark:text-[var(--color-brand-200)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
              )}
            >
              <Pencil className="h-3 w-3" aria-hidden="true" />
              Write
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('preview');
              }}
              aria-pressed={mode === 'preview'}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 font-medium transition',
                mode === 'preview'
                  ? 'bg-[var(--color-brand-50)] text-[var(--color-brand-700)] dark:bg-[var(--color-brand-500)]/20 dark:text-[var(--color-brand-200)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
              )}
            >
              <Eye className="h-3 w-3" aria-hidden="true" />
              Preview
            </button>
          </div>
        </div>

        {mode === 'write' ? (
          <textarea
            ref={textareaRef}
            id={id}
            rows={rows}
            value={value}
            onChange={(event) => {
              onChange(event.target.value);
            }}
            placeholder={placeholder}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="w-full resize-y bg-transparent px-3 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
          />
        ) : (
          <div className="min-h-[120px] px-3 py-2.5">
            <RichTextPreview content={value} />
          </div>
        )}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : (
        <p className="text-xs text-[var(--color-text-muted)]">
          Supports **bold**, *italic*, `code`, `- ` lists, and `- [ ] ` checklists.
        </p>
      )}
    </div>
  );
}
