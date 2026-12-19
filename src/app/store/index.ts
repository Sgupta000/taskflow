import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { boardReducer } from '@/features/kanban/store/boardSlice';
import { projectsReducer } from '@/features/projects/store/projectsSlice';
import { activityReducer } from '@/features/tasks/store/activitySlice';
import { tasksReducer } from '@/features/tasks/store/tasksSlice';
import { appConfig } from '@/shared/config/env';
import { createPersistenceMiddleware } from './persistenceMiddleware';
import { buildSeedState } from './seedData';
import { loadPersistedState } from './storage';

const rootReducer = combineReducers({
  tasks: tasksReducer,
  projects: projectsReducer,
  activity: activityReducer,
  board: boardReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export interface CreateStoreOptions {
  readonly preloadedState?: Partial<RootState>;
  readonly enablePersistence?: boolean;
}

/**
 * Store factory used both by the runtime singleton and by isolated unit/integration tests.
 */
export function createAppStore(options: CreateStoreOptions = {}) {
  const { preloadedState, enablePersistence = false } = options;

  return configureStore({
    reducer: rootReducer,
    preloadedState: preloadedState as RootState | undefined,
    middleware: (getDefaultMiddleware) => {
      const base = getDefaultMiddleware({
        serializableCheck: true,
        immutableCheck: true,
      });
      return enablePersistence
        ? base.concat(createPersistenceMiddleware<RootState>())
        : base;
    },
  });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];

function resolveInitialState(): Partial<RootState> | undefined {
  const persisted = loadPersistedState();
  if (persisted) {
    return persisted;
  }
  return appConfig.enableSeedData ? buildSeedState() : undefined;
}

export const store = createAppStore({
  preloadedState: resolveInitialState(),
  enablePersistence: true,
});
