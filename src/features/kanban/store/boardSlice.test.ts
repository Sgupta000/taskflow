import { describe, expect, it } from 'vitest';
import {
  boardReducer,
  boardReset,
  columnsReordered,
  columnUpdated,
  DEFAULT_BOARD_COLUMNS,
} from './boardSlice';

describe('boardSlice', () => {
  it('updates column title, WIP limit, and visibility', () => {
    const state = boardReducer(
      undefined,
      columnUpdated({
        status: 'in_progress',
        changes: { title: 'Doing', wipLimit: 3, isVisible: false },
      }),
    );

    const updated = state.columns.find((col) => col.status === 'in_progress');
    expect(updated).toEqual({
      status: 'in_progress',
      title: 'Doing',
      wipLimit: 3,
      isVisible: false,
    });
  });

  it('reorders columns while preserving any omitted columns', () => {
    const state = boardReducer(undefined, columnsReordered(['completed', 'todo']));

    expect(state.columns[0]?.status).toBe('completed');
    expect(state.columns[1]?.status).toBe('todo');
    expect(state.columns).toHaveLength(DEFAULT_BOARD_COLUMNS.length);
  });

  it('resets columns back to defaults', () => {
    let state = boardReducer(
      undefined,
      columnUpdated({ status: 'backlog', changes: { title: 'Icebox' } }),
    );
    state = boardReducer(state, boardReset());

    expect(state.columns).toEqual(DEFAULT_BOARD_COLUMNS);
  });
});
