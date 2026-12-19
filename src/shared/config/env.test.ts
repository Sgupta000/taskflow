import { describe, expect, it } from 'vitest';
import { parseEnv } from './env';

describe('parseEnv', () => {
  it('applies sensible defaults when environment variables are omitted', () => {
    const config = parseEnv({});

    expect(config).toEqual({
      appName: 'TaskFlow',
      appVersion: '0.1.0',
      storageDriver: 'localstorage',
      storagePrefix: 'taskflow_v1',
      enableSeedData: true,
    });
    expect(Object.isFrozen(config)).toBe(true);
  });

  it('parses valid overrides and coerces boolean flags', () => {
    const config = parseEnv({
      VITE_APP_NAME: 'TaskFlow Pro',
      VITE_APP_VERSION: '1.2.3',
      VITE_STORAGE_DRIVER: 'indexeddb',
      VITE_STORAGE_PREFIX: 'tf_custom',
      VITE_ENABLE_SEED_DATA: 'false',
    });

    expect(config).toEqual({
      appName: 'TaskFlow Pro',
      appVersion: '1.2.3',
      storageDriver: 'indexeddb',
      storagePrefix: 'tf_custom',
      enableSeedData: false,
    });
  });

  it('throws when an unsupported storage driver is configured', () => {
    expect(() =>
      parseEnv({
        VITE_STORAGE_DRIVER: 'sqlite',
      }),
    ).toThrow();
  });
});
