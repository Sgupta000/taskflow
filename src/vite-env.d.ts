/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string;
  readonly VITE_APP_VERSION?: string;
  readonly VITE_STORAGE_DRIVER?: string;
  readonly VITE_STORAGE_PREFIX?: string;
  readonly VITE_ENABLE_SEED_DATA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
