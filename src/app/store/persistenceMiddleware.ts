import type { Middleware } from '@reduxjs/toolkit';
import { savePersistedState } from './storage';

const PERSIST_DEBOUNCE_MS = 250;

/**
 * Debounced persistence middleware.
 * Coalesces rapid state mutations (e.g., dragging cards or typing bulk updates)
 * into a single synchronous localStorage write after `delayMs`.
 */
export function createPersistenceMiddleware<TState>(
  delayMs: number = PERSIST_DEBOUNCE_MS,
): Middleware<object, TState> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (storeApi) => (next) => (action) => {
    const result = next(action);

    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      savePersistedState(storeApi.getState());
      timeoutId = null;
    }, delayMs);

    return result;
  };
}
