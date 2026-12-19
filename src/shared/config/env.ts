import { z } from 'zod';

const envSchema = z.object({
  VITE_APP_NAME: z.string().min(1).default('TaskFlow'),
  VITE_APP_VERSION: z.string().min(1).default('0.1.0'),
  VITE_STORAGE_DRIVER: z.enum(['localstorage', 'indexeddb']).default('localstorage'),
  VITE_STORAGE_PREFIX: z.string().min(1).default('taskflow_v1'),
  VITE_ENABLE_SEED_DATA: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
});

export type AppConfig = Readonly<{
  appName: string;
  appVersion: string;
  storageDriver: 'localstorage' | 'indexeddb';
  storagePrefix: string;
  enableSeedData: boolean;
}>;

/**
 * Parses and validates runtime environment variables.
 * Fails fast during startup if an invalid configuration is supplied.
 */
export function parseEnv(rawEnv: Record<string, unknown>): AppConfig {
  const parsed = envSchema.parse(rawEnv);

  return Object.freeze({
    appName: parsed.VITE_APP_NAME,
    appVersion: parsed.VITE_APP_VERSION,
    storageDriver: parsed.VITE_STORAGE_DRIVER,
    storagePrefix: parsed.VITE_STORAGE_PREFIX,
    enableSeedData: parsed.VITE_ENABLE_SEED_DATA,
  });
}

export const appConfig: AppConfig = parseEnv({
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME,
  VITE_APP_VERSION: import.meta.env.VITE_APP_VERSION,
  VITE_STORAGE_DRIVER: import.meta.env.VITE_STORAGE_DRIVER,
  VITE_STORAGE_PREFIX: import.meta.env.VITE_STORAGE_PREFIX,
  VITE_ENABLE_SEED_DATA: import.meta.env.VITE_ENABLE_SEED_DATA,
});
