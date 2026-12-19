# TaskFlow

A production-quality, client-side task management platform built with **React 19**, **TypeScript (strict mode)**, **Redux Toolkit**, **Tailwind CSS v4**, **dnd-kit**, **Recharts**, **Vitest**, and **Playwright**.

Designed with a feature-based architecture, normalized state, centralized Zod validation, accessible keyboard interactions, and zero-backend persistence via `localStorage`.

> **Portfolio Note:** Replace the screenshot placeholders below after deploying or capturing local views (`docs/screenshots/`).

---

## Features

### Task Management
- Create, edit, duplicate, and delete tasks with instant toast feedback.
- Priority levels (`Critical`, `High`, `Medium`, `Low`) and workflow statuses (`Backlog`, `Todo`, `In Progress`, `In Review`, `Completed`).
- XSS-safe rich-text description editor with formatting toolbar (bold, italic, inline code, bullet lists, checklists) and live preview.
- Due dates, reminders, labels, and project assignments.
- Interactive subtask checklists with live completion progress bars.
- Task dependencies with iterative DFS **cycle detection** (blocks self-references and circular chains while allowing valid diamond DAGs) and automatic reference cleanup on delete.
- Bulk task selection bar (complete, change priority, or delete multiple tasks at once).
- Chronological per-task activity timeline.

### Project Management
- Create, edit, archive/unarchive, and delete projects with custom accent colors.
- Live project progress bars and counts (`Total`, `Done`, `Overdue`) derived from normalized Redux state.
- Direct deep-links from each project card to filtered task views (`/tasks?project=<id>`).

### Kanban Board
- Accessible drag-and-drop powered by `@dnd-kit/core` and `@dnd-kit/sortable`.
- Pointer sensor (6px activation distance so clicks open details cleanly) + keyboard sensor with live screen-reader announcements.
- Smooth `DragOverlay` lifting animation.
- Customizable columns: rename titles, toggle visibility, reorder lanes, configure **WIP limits** (with warning highlights and toast alerts), and reset defaults.
- Column-scoped quick-add task buttons.

### Dashboard & Analytics
- Real-time KPI cards: Total Tasks, Completed (with completion rate), Pending, and Overdue (completed tasks are never counted as overdue).
- **Weekly Completion Trend** bar chart (created vs completed across the last 7 UTC days).
- **Priority Distribution** donut chart with counts legend.
- Project overview progress widget and recent workspace activity feed.

### Advanced Filtering & Search
- Debounced search across titles, descriptions, and labels (`useDebounce`).
- Multi-select status and priority filters, project & label dropdowns, and inclusive due-date range filters.
- Multi-field sorting (primary + secondary rule with ascending/descending toggle; null due dates always sort last).
- Named **saved filter presets** persisted in `localStorage`.
- One-click **Clear All** and URL query-parameter sync for `?project=<id>`.

### UI/UX & Engineering
- Responsive SaaS layout with desktop sidebar, mobile navigation drawer, and skip-to-content link.
- Light, Dark, and System themes persisted to `localStorage` with `prefers-reduced-motion` support.
- Accessible `Modal`, `Drawer`, `ToastProvider`, `Skeleton`, and `EmptyState` primitives.
- Root and per-route `ErrorBoundary` instances for fault isolation.
- Lazy-loaded routes and isolated vendor chunks (`vendor-react`, `vendor-state`, `vendor-forms`, `vendor-dnd`, `vendor-charts`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| UI Framework | React 19, Vite 6 |
| Language | TypeScript 5.8 (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`) |
| State & Persistence | Redux Toolkit (`createEntityAdapter`), React Redux, debounced `localStorage` middleware |
| Routing | React Router 7 (`React.lazy` + `Suspense`) |
| Styling | Tailwind CSS v4 with CSS custom property tokens |
| Forms & Validation | React Hook Form, Zod, `@hookform/resolvers` |
| Drag & Drop | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` |
| Charts | Recharts 2 |
| Unit / Integration Testing | Vitest, React Testing Library, `@testing-library/user-event` |
| E2E Testing | Playwright |
| Code Quality | ESLint 9 (`strictTypeChecked`), Prettier |

---

## Architecture Overview

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for detailed design decisions, state normalization, cycle detection, and persistence hydration flow.

```text
src/
├── app/
│   ├── App.tsx                  # Root ErrorBoundary, Redux Provider, Theme & Toast providers
│   ├── AppLayout.tsx            # Responsive sidebar/mobile drawer shell
│   ├── router.tsx               # Lazy-loaded routes with per-route ErrorBoundary
│   ├── providers/
│   │   └── ThemeProvider.tsx    # Light / Dark / System theme sync
│   └── store/
│       ├── index.ts             # Store factory (createAppStore) & singleton
│       ├── hooks.ts             # Typed useAppDispatch / useAppSelector
│       ├── selectors.ts         # Memoized entity & derived selectors
│       ├── persistenceMiddleware.ts
│       ├── storage.ts           # Safe hydration & structural validation
│       └── seedData.ts          # Initial workspace seed data
├── features/
│   ├── dashboard/               # KPI metrics, Recharts charts, analytics utilities
│   ├── filters/                 # Filter/sort engine, saved presets, TaskFilterBar
│   ├── kanban/                  # dnd-kit board, columns, cards, boardSlice
│   ├── projects/                # Project CRUD, progress stats, projectsSlice
│   ├── settings/                # Theme preferences & storage diagnostics
│   └── tasks/                   # Task CRUD, RichTextEditor, TaskDetailDrawer, tasksSlice
├── shared/
│   ├── components/              # ErrorBoundary, RouteLoadingFallback, reusable UI kit
│   ├── config/env.ts            # Zod-validated runtime configuration
│   ├── hooks/useDebounce.ts
│   ├── lib/                     # Pure helpers (cn, id, date)
│   ├── types/domain.ts          # Shared domain models & literal unions
│   └── validation/schemas.ts    # Centralized Zod schemas
├── styles/index.css             # Tailwind v4 + semantic theme tokens
└── test/setup.ts                # Vitest + jest-dom + ResizeObserver stub
```

---

## Getting Started

### Prerequisites
- Node.js **20+**
- npm **10+**

### Installation
```bash
npm install
cp .env.example .env.local
npm run dev
```

### Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_APP_NAME` | `TaskFlow` | Application display name |
| `VITE_APP_VERSION` | `0.1.0` | Version badge shown in the sidebar |
| `VITE_STORAGE_DRIVER` | `localstorage` | Storage driver (`localstorage` \| `indexeddb`) |
| `VITE_STORAGE_PREFIX` | `taskflow_v1` | Prefix for persisted storage keys |
| `VITE_ENABLE_SEED_DATA` | `true` | Seed sample tasks/projects when storage is empty |

---

## Testing

```bash
# Run all unit, component, Redux, and integration tests
npm run test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# Type checking & linting
npm run typecheck
npm run lint

# Playwright E2E tests (download browser once)
npx playwright install chromium
npm run build
npm run test:e2e
```

---

## Build & Deployment

```bash
npm run build
npm run preview
```

Deploy the generated `dist/` directory to any static host with SPA fallback routing enabled:
- **Vercel:** Framework preset `Vite`, Build command `npm run build`, Output directory `dist`.
- **Netlify:** Build command `npm run build`, Publish directory `dist`, add redirect `/* /index.html 200`.
- **GitHub Pages:** Configure `base` in `vite.config.ts` to match your repository path and publish `dist/` via GitHub Actions.

---

## Screenshots

| Dashboard | Kanban Board | Tasks & Filters |
| --- | --- | --- |
| _Add screenshot_ | _Add screenshot_ | _Add screenshot_ |

---

## License

Licensed under the [MIT License](./LICENSE).
