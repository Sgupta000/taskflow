import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { TaskStatus } from '@/shared/types';

export interface BoardColumnConfig {
  readonly status: TaskStatus;
  readonly title: string;
  readonly wipLimit: number | null;
  readonly isVisible: boolean;
}

export interface BoardState {
  readonly columns: readonly BoardColumnConfig[];
}

export const DEFAULT_BOARD_COLUMNS: readonly BoardColumnConfig[] = [
  { status: 'backlog', title: 'Backlog', wipLimit: null, isVisible: true },
  { status: 'todo', title: 'Todo', wipLimit: 10, isVisible: true },
  { status: 'in_progress', title: 'In Progress', wipLimit: 4, isVisible: true },
  { status: 'in_review', title: 'In Review', wipLimit: 4, isVisible: true },
  { status: 'completed', title: 'Completed', wipLimit: null, isVisible: true },
];

const initialState: BoardState = {
  columns: DEFAULT_BOARD_COLUMNS,
};

export const boardSlice = createSlice({
  name: 'board',
  initialState,
  reducers: {
    columnUpdated(
      state,
      action: PayloadAction<{
        status: TaskStatus;
        changes: Partial<Omit<BoardColumnConfig, 'status'>>;
      }>,
    ) {
      const target = state.columns.find((col) => col.status === action.payload.status);
      if (!target) return;
      Object.assign(target, action.payload.changes);
    },
    columnsReordered(state, action: PayloadAction<readonly TaskStatus[]>) {
      const map = new Map(state.columns.map((col) => [col.status, col]));
      const next: BoardColumnConfig[] = [];
      for (const status of action.payload) {
        const col = map.get(status);
        if (col) {
          next.push(col);
          map.delete(status);
        }
      }
      // Preserve any columns omitted from payload so none are lost.
      for (const remaining of map.values()) {
        next.push(remaining);
      }
      state.columns = next;
    },
    boardReset(state) {
      state.columns = [...DEFAULT_BOARD_COLUMNS];
    },
  },
});

export const { columnUpdated, columnsReordered, boardReset } = boardSlice.actions;
export const boardReducer = boardSlice.reducer;
