import { useEffect, useState } from 'react';
import {
  ArrowDownUp,
  BookmarkPlus,
  Filter,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Badge, Button, Input, Select, type SelectOption } from '@/shared/components';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { cn } from '@/shared/lib';
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Project,
  type TaskPriority,
  type TaskStatus,
} from '@/shared/types';
import {
  countActiveFilters,
  type SavedFilterPreset,
  type SortDirection,
  type SortField,
  type TaskFilterState,
} from '../lib/filterEngine';

const STATUS_LABELS: Record<TaskStatus, string> = {
  backlog: 'Backlog',
  todo: 'Todo',
  in_progress: 'In Progress',
  in_review: 'In Review',
  completed: 'Completed',
};

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

const SORT_OPTIONS: readonly SelectOption[] = [
  { value: 'priority', label: 'Priority' },
  { value: 'dueDate', label: 'Due Date' },
  { value: 'status', label: 'Status' },
  { value: 'title', label: 'Title' },
  { value: 'createdAt', label: 'Created Date' },
];

export interface TaskFilterBarProps {
  readonly filters: TaskFilterState;
  readonly onChange: (next: TaskFilterState) => void;
  readonly onClearAll: () => void;
  readonly projects: readonly Project[];
  readonly availableLabels: readonly string[];
  readonly presets: readonly SavedFilterPreset[];
  readonly onSavePreset: (name: string) => void;
  readonly onApplyPreset: (preset: SavedFilterPreset) => void;
  readonly onDeletePreset: (id: string) => void;
}

export function TaskFilterBar({
  filters,
  onChange,
  onClearAll,
  projects,
  availableLabels,
  presets,
  onSavePreset,
  onApplyPreset,
  onDeletePreset,
}: TaskFilterBarProps) {
  const [searchInput, setSearchInput] = useState(filters.search);
  const [isExpanded, setIsExpanded] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [isSavingPreset, setIsSavingPreset] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 250);

  // Sync debounced search text into filter state.
  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      onChange({ ...filters, search: debouncedSearch });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Keep local search input aligned when presets or Clear All reset filters.
  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  const activeCount = countActiveFilters(filters);
  const primarySort = filters.sortRules[0] ?? { field: 'priority' as SortField, direction: 'desc' as SortDirection };
  const secondarySort = filters.sortRules[1] ?? { field: 'dueDate' as SortField, direction: 'asc' as SortDirection };

  const toggleStatus = (status: TaskStatus) => {
    const exists = filters.statuses.includes(status);
    onChange({
      ...filters,
      statuses: exists
        ? filters.statuses.filter((item) => item !== status)
        : [...filters.statuses, status],
    });
  };

  const togglePriority = (priority: TaskPriority) => {
    const exists = filters.priorities.includes(priority);
    onChange({
      ...filters,
      priorities: exists
        ? filters.priorities.filter((item) => item !== priority)
        : [...filters.priorities, priority],
    });
  };

  const updateSortRule = (index: 0 | 1, field: SortField, direction: SortDirection) => {
    const nextRules = [
      index === 0 ? { field, direction } : primarySort,
      index === 1 ? { field, direction } : secondarySort,
    ];
    onChange({ ...filters, sortRules: nextRules });
  };

  const handleSavePreset = () => {
    const trimmed = presetName.trim();
    if (!trimmed) return;
    onSavePreset(trimmed);
    setPresetName('');
    setIsSavingPreset(false);
  };

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-card)]">
      {/* Primary search & controls row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <Input
            aria-label="Search tasks"
            placeholder="Search by title, description, or label…"
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.target.value);
            }}
            leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            rightElement={
              searchInput ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchInput('');
                    onChange({ ...filters, search: '' });
                  }}
                  className="cursor-pointer rounded p-0.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : undefined
            }
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={isExpanded ? 'secondary' : 'outline'}
            size="md"
            leftIcon={<Filter className="h-4 w-4" aria-hidden="true" />}
            aria-expanded={isExpanded}
            onClick={() => {
              setIsExpanded((current) => !current);
            }}
          >
            Filters
            {activeCount > 0 ? <Badge variant="brand">{activeCount}</Badge> : null}
          </Button>

          <Button
            variant="ghost"
            size="md"
            leftIcon={<BookmarkPlus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => {
              setIsSavingPreset((current) => !current);
            }}
          >
            Save View
          </Button>

          {activeCount > 0 ? (
            <Button
              variant="ghost"
              size="md"
              leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
              onClick={onClearAll}
            >
              Clear All
            </Button>
          ) : null}
        </div>
      </div>

      {/* Inline save preset form */}
      {isSavingPreset ? (
        <div className="flex items-center gap-2 rounded-xl bg-[var(--color-surface-muted)] p-3">
          <Input
            aria-label="Filter preset name"
            placeholder="Preset name (e.g., Critical Overdue)"
            value={presetName}
            onChange={(event) => {
              setPresetName(event.target.value);
            }}
          />
          <Button size="sm" onClick={handleSavePreset}>
            Save
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setIsSavingPreset(false);
              setPresetName('');
            }}
          >
            Cancel
          </Button>
        </div>
      ) : null}

      {/* Saved filter presets */}
      {presets.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[var(--color-text-muted)]">Saved views:</span>
          {presets.map((preset) => (
            <div
              key={preset.id}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] py-0.5 pr-1 pl-3 text-xs"
            >
              <button
                type="button"
                onClick={() => {
                  onApplyPreset(preset);
                }}
                className="cursor-pointer font-medium text-[var(--color-text-primary)] hover:text-[var(--color-brand-600)]"
              >
                {preset.name}
              </button>
              <button
                type="button"
                aria-label={`Delete preset ${preset.name}`}
                onClick={() => {
                  onDeletePreset(preset.id);
                }}
                className="cursor-pointer rounded-full p-1 text-[var(--color-text-muted)] hover:text-red-600"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {/* Expandable multi-facet filters & multi-field sort */}
      {isExpanded ? (
        <div className="space-y-4 border-t border-[var(--color-border)] pt-4">
          <div className="grid gap-4 md:grid-cols-2">
            <fieldset className="space-y-2">
              <legend className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Status
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {TASK_STATUSES.map((status) => {
                  const active = filters.statuses.includes(status);
                  return (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        toggleStatus(status);
                      }}
                      className={cn(
                        'cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition',
                        active
                          ? 'border-[var(--color-brand-600)] bg-[var(--color-brand-600)] text-white'
                          : 'border-[var(--color-border-strong)] bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]',
                      )}
                    >
                      {STATUS_LABELS[status]}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="space-y-2">
              <legend className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Priority
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {TASK_PRIORITIES.map((priority) => {
                  const active = filters.priorities.includes(priority);
                  return (
                    <button
                      key={priority}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        togglePriority(priority);
                      }}
                      className={cn(
                        'cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition',
                        active
                          ? 'border-[var(--color-brand-600)] bg-[var(--color-brand-600)] text-white'
                          : 'border-[var(--color-border-strong)] bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]',
                      )}
                    >
                      {PRIORITY_LABELS[priority]}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Select
              label="Project"
              value={filters.projectId}
              options={[
                { value: '', label: 'All projects' },
                ...projects.map((project) => ({ value: project.id, label: project.name })),
              ]}
              onChange={(event) => {
                onChange({ ...filters, projectId: event.target.value });
              }}
            />

            <Select
              label="Label"
              value={filters.label}
              options={[
                { value: '', label: 'All labels' },
                ...availableLabels.map((label) => ({ value: label, label: `#${label}` })),
              ]}
              onChange={(event) => {
                onChange({ ...filters, label: event.target.value });
              }}
            />

            <Input
              label="Due from"
              type="date"
              value={filters.dueDateFrom}
              onChange={(event) => {
                onChange({ ...filters, dueDateFrom: event.target.value });
              }}
            />

            <Input
              label="Due to"
              type="date"
              value={filters.dueDateTo}
              onChange={(event) => {
                onChange({ ...filters, dueDateTo: event.target.value });
              }}
            />
          </div>

          <div className="grid gap-3 border-t border-[var(--color-border)] pt-3 sm:grid-cols-2">
            <div className="flex items-end gap-2">
              <Select
                label="Sort by"
                value={primarySort.field}
                options={SORT_OPTIONS}
                onChange={(event) => {
                  updateSortRule(0, event.target.value as SortField, primarySort.direction);
                }}
              />
              <Button
                variant="outline"
                size="icon"
                aria-label={`Primary sort direction: ${primarySort.direction}`}
                title={primarySort.direction === 'asc' ? 'Ascending' : 'Descending'}
                onClick={() => {
                  updateSortRule(
                    0,
                    primarySort.field,
                    primarySort.direction === 'asc' ? 'desc' : 'asc',
                  );
                }}
              >
                <ArrowDownUp className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="flex items-end gap-2">
              <Select
                label="Then by"
                value={secondarySort.field}
                options={SORT_OPTIONS}
                onChange={(event) => {
                  updateSortRule(1, event.target.value as SortField, secondarySort.direction);
                }}
              />
              <Button
                variant="outline"
                size="icon"
                aria-label={`Secondary sort direction: ${secondarySort.direction}`}
                title={secondarySort.direction === 'asc' ? 'Ascending' : 'Descending'}
                onClick={() => {
                  updateSortRule(
                    1,
                    secondarySort.field,
                    secondarySort.direction === 'asc' ? 'desc' : 'asc',
                  );
                }}
              >
                <ArrowDownUp className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
