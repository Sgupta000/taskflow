import { appConfig } from '@/shared/config/env';

const STATE_STORAGE_KEY = `${appConfig.storagePrefix}_state`;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEntityState(value: unknown): boolean {
  return isRecord(value) && Array.isArray(value.ids) && isRecord(value.entities);
}

/**
 * Loads and validates persisted Redux state from localStorage.
 * Returns `undefined` if no data exists or the payload fails structural validation,
 * preventing stale/corrupted storage from crashing the application on startup.
 */
export function loadPersistedState(key: string = STATE_STORAGE_KEY): unknown {
  if (typeof window === 'undefined') {
    return undefined;
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return undefined;

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return undefined;

    if (!isEntityState(parsed.tasks) || !isEntityState(parsed.projects)) {
      return undefined;
    }

    if (!isRecord(parsed.activity) || !Array.isArray(parsed.activity.items)) {
      return undefined;
    }

    if (!isRecord(parsed.board) || !Array.isArray(parsed.board.columns)) {
      return undefined;
    }

    return parsed;
  } catch {
    return undefined;
  }
}

/**
 * Safely serializes Redux state to localStorage.
 * Handles quota exhaustion and restricted privacy modes gracefully.
 */
export function savePersistedState(state: unknown, key: string = STATE_STORAGE_KEY): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearPersistedState(key: string = STATE_STORAGE_KEY): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors.
  }
}
