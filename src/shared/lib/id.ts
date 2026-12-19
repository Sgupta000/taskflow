/**
 * Generates collision-resistant string identifiers.
 * Uses `crypto.randomUUID()` when available and falls back to a deterministic
 * entropy-based format for older test/browser environments.
 */
export function createId(prefix?: string): string {
  const raw =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

  return prefix ? `${prefix}_${raw}` : raw;
}
