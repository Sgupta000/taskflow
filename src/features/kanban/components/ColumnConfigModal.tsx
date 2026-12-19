import { ArrowDown, ArrowUp, RotateCcw } from 'lucide-react';
import { Button, Input, Modal } from '@/shared/components';
import type { BoardColumnConfig } from '@/features/kanban/store/boardSlice';
import type { TaskStatus } from '@/shared/types';

export interface ColumnConfigModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly columns: readonly BoardColumnConfig[];
  readonly onUpdateColumn: (
    status: TaskStatus,
    changes: Partial<Omit<BoardColumnConfig, 'status'>>,
  ) => void;
  readonly onReorderColumns: (order: readonly TaskStatus[]) => void;
  readonly onReset: () => void;
}

export function ColumnConfigModal({
  isOpen,
  onClose,
  columns,
  onUpdateColumn,
  onReorderColumns,
  onReset,
}: ColumnConfigModalProps) {
  const moveColumn = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= columns.length) return;
    const order = columns.map((col) => col.status);
    const current = order[index];
    const target = order[targetIndex];
    if (!current || !target) return;
    order[index] = target;
    order[targetIndex] = current;
    onReorderColumns(order);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Customize Board Columns"
      description="Rename columns, set WIP limits, toggle visibility, or reorder."
      size="lg"
      footer={
        <div className="flex w-full items-center justify-between">
          <Button
            variant="ghost"
            leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            onClick={onReset}
          >
            Reset Defaults
          </Button>
          <Button onClick={onClose}>Done</Button>
        </div>
      }
    >
      <div className="space-y-3">
        {columns.map((column, index) => (
          <div
            key={column.status}
            className="flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={column.isVisible}
                onChange={(event) => {
                  onUpdateColumn(column.status, { isVisible: event.target.checked });
                }}
                aria-label={`Show ${column.title} column`}
                className="h-4 w-4 cursor-pointer rounded accent-[var(--color-brand-600)]"
              />
              <div className="flex flex-col">
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={index === 0}
                  aria-label={`Move ${column.title} left`}
                  onClick={() => {
                    moveColumn(index, -1);
                  }}
                  className="h-6 w-6"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={index === columns.length - 1}
                  aria-label={`Move ${column.title} right`}
                  onClick={() => {
                    moveColumn(index, 1);
                  }}
                  className="h-6 w-6"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="flex-1">
              <Input
                aria-label={`Title for ${column.status} column`}
                value={column.title}
                onChange={(event) => {
                  onUpdateColumn(column.status, { title: event.target.value });
                }}
              />
            </div>

            <div className="w-full sm:w-28">
              <Input
                aria-label={`WIP limit for ${column.title}`}
                type="number"
                min={0}
                placeholder="No limit"
                value={column.wipLimit === null ? '' : String(column.wipLimit)}
                onChange={(event) => {
                  const raw = event.target.value;
                  if (raw === '') {
                    onUpdateColumn(column.status, { wipLimit: null });
                    return;
                  }
                  const parsed = Number.parseInt(raw, 10);
                  if (!Number.isNaN(parsed) && parsed >= 0) {
                    onUpdateColumn(column.status, { wipLimit: parsed });
                  }
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
