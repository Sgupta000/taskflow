import { beforeEach, describe, expect, it } from 'vitest';
import { buildSeedState } from './seedData';
import { clearPersistedState, loadPersistedState, savePersistedState } from './storage';

const TEST_KEY = 'taskflow_test_state';

describe('storage persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('round-trips a valid state snapshot', () => {
    const seed = buildSeedState();
    expect(savePersistedState(seed, TEST_KEY)).toBe(true);

    const loaded = loadPersistedState(TEST_KEY);
    expect(loaded).toEqual(seed);

    clearPersistedState(TEST_KEY);
    expect(loadPersistedState(TEST_KEY)).toBeUndefined();
  });

  it('returns undefined for corrupted JSON', () => {
    window.localStorage.setItem(TEST_KEY, '{not-valid-json');
    expect(loadPersistedState(TEST_KEY)).toBeUndefined();
  });

  it('returns undefined when required slices fail structural validation', () => {
    window.localStorage.setItem(TEST_KEY, JSON.stringify({ tasks: { bad: true } }));
    expect(loadPersistedState(TEST_KEY)).toBeUndefined();
  });
});
