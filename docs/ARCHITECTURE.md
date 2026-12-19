# Architecture Documentation

## Design Principles

TaskFlow follows a **feature-based modular architecture** where vertical domain slices (`tasks`, `projects`, `kanban`, `dashboard`, `filters`, `settings`) own their UI, state slices, domain helpers, and tests. Cross-cutting concerns live strictly in `src/shared/` and composition happens in `src/app/`.

- **Single Source of Truth:** Domain types (`src/shared/types/domain.ts`) and Zod schemas (`src/shared/validation/schemas.ts`) define contracts shared by forms, reducers, and persistence checks.
- **No Unnecessary Abstractions:** Pure domain functions (cycle detection, analytics aggregation, filter/sort engine) are plain TypeScript modules tested directly without React overhead.
- **Fault Isolation:** Both the root app and each lazy-loaded route are wrapped in `ErrorBoundary` instances.

## State Management & Normalization

TaskFlow uses **Redux Toolkit** with `createEntityAdapter` for normalized collections:

- `tasks`: `{ ids: EntityId[], entities: Record<EntityId, Task | undefined> }`
- `projects`: `{ ids: EntityId[], entities: Record<EntityId, Project | undefined> }`
- `activity`: bounded newest-first array (max 250 events) to cap storage growth
- `board`: customizable Kanban column definitions (`status`, `title`, `wipLimit`, `isVisible`)

### Referential Integrity
- Deleting a task (single or bulk) scrubs its ID from every remaining task's `dependencyIds`.
- Deleting a project dispatches `projectUnlinked` to clear `projectId` on associated tasks rather than leaving broken references.

### Store Factory
`createAppStore({ preloadedState, enablePersistence })` enables both the runtime singleton and isolated Vitest test suites without global state leakage.

## Persistence Strategy

State mutations pass through `createPersistenceMiddleware`, which debounces writes to `localStorage` by **250ms**. On startup, `loadPersistedState()` verifies:
1. Valid JSON parsing.
2. Presence of expected entity maps (`ids` + `entities`) and slice arrays.

If validation fails, the app safely falls back to seed data (when `VITE_ENABLE_SEED_DATA=true`) or an empty initial state rather than crashing.

## Key Algorithms & Security Decisions

- **Dependency Cycle Detection (`hasDependencyCycle`)**: Iterative depth-first search (DFS) prevents self-dependencies and circular chains (`A -> B -> A`) without risking call-stack overflow, while allowing valid diamond DAGs.
- **XSS-Safe Rich Text (`RichTextEditor`)**: Formats bold, italic, inline code, bullet lists, and checklists directly as React elements — **never** using `dangerouslySetInnerHTML`.
- **Overlay Focus Management (`Modal` & `Drawer`)**: Uses an `onCloseRef` pattern so effects only run on `isOpen` transitions, preventing focus theft when parents re-render with inline callbacks.

## Performance & Code Splitting

- Every route is loaded via `React.lazy()` + `Suspense`.
- Heavy vendor dependencies are split into dedicated Rollup chunks (`vendor-react`, `vendor-state`, `vendor-forms`, `vendor-dnd`, `vendor-charts`).
- High-churn list/board nodes (`TaskRow`, `KanbanCard`) are wrapped in `React.memo`.
- Search inputs are debounced (`useDebounce`, 250ms) prior to running `applyTaskFiltersAndSort`.

## Future Backend Migration Path

Because all reads/writes go through Redux actions and memoized selectors, introducing a REST/GraphQL backend later requires only:
1. Replacing `createPersistenceMiddleware` with RTK Query or async thunks.
2. Mapping API DTOs into the existing `Task`, `Project`, and `ActivityEvent` domain types.
