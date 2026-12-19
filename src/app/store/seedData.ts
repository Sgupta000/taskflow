import { projectsAdapter } from '@/features/projects/store/projectsSlice';
import { tasksAdapter } from '@/features/tasks/store/tasksSlice';
import { DEFAULT_BOARD_COLUMNS } from '@/features/kanban/store/boardSlice';
import type { ActivityEvent, Project, Task } from '@/shared/types';

function daysFromNowIso(offsetDays: number): string {
  const date = new Date();
  date.setUTCHours(12, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString();
}

export const SEED_PROJECTS: readonly Project[] = [
  {
    id: 'proj_platform',
    name: 'Platform Core',
    description: 'Architecture, Redux state normalization, and performance.',
    color: '#6366f1',
    isArchived: false,
    createdAt: daysFromNowIso(-14),
    updatedAt: daysFromNowIso(-1),
  },
  {
    id: 'proj_growth',
    name: 'Product Analytics',
    description: 'Executive dashboards, KPI trends, and saved views.',
    color: '#10b981',
    isArchived: false,
    createdAt: daysFromNowIso(-10),
    updatedAt: daysFromNowIso(-2),
  },
];

export const SEED_TASKS: readonly Task[] = [
  {
    id: 'task_design_system',
    projectId: 'proj_platform',
    title: 'Finalize accessible design system tokens',
    description:
      'Ensure **light** and **dark** theme variables meet WCAG AA contrast.\n- [x] Define semantic surface tokens\n- [x] Build Modal and Drawer portals\n- [x] Add Toast notification stack',
    priority: 'high',
    status: 'completed',
    labels: ['ui', 'accessibility'],
    dueDate: daysFromNowIso(-2),
    reminderAt: null,
    subtasks: [
      { id: 'sub_1', title: 'Audit color contrast ratios', isCompleted: true, order: 0 },
      { id: 'sub_2', title: 'Verify Escape key focus restoration', isCompleted: true, order: 1 },
    ],
    dependencyIds: [],
    order: 0,
    createdAt: daysFromNowIso(-9),
    updatedAt: daysFromNowIso(-2),
    completedAt: daysFromNowIso(-2),
  },
  {
    id: 'task_redux_store',
    projectId: 'proj_platform',
    title: 'Wire normalized Redux Toolkit store & persistence',
    description:
      'Use `createEntityAdapter` for tasks and projects.\n- Persist updates with debounced localStorage middleware\n- Guard hydration against corrupted payloads',
    priority: 'critical',
    status: 'completed',
    labels: ['state', 'architecture'],
    dueDate: daysFromNowIso(-1),
    reminderAt: null,
    subtasks: [
      { id: 'sub_3', title: 'Design tasksSlice entity adapter', isCompleted: true, order: 0 },
      { id: 'sub_4', title: 'Add debounced persistence middleware', isCompleted: true, order: 1 },
    ],
    dependencyIds: ['task_design_system'],
    order: 1,
    createdAt: daysFromNowIso(-7),
    updatedAt: daysFromNowIso(0),
    completedAt: daysFromNowIso(0),
  },
  {
    id: 'task_kanban_dnd',
    projectId: 'proj_platform',
    title: 'Build accessible Kanban drag-and-drop board',
    description:
      'Integrate `@dnd-kit/core` and `@dnd-kit/sortable` with keyboard sensors and live screen-reader announcements.',
    priority: 'high',
    status: 'in_progress',
    labels: ['kanban', 'dnd'],
    dueDate: daysFromNowIso(3),
    reminderAt: null,
    subtasks: [
      { id: 'sub_5', title: 'Configure pointer and keyboard sensors', isCompleted: false, order: 0 },
      { id: 'sub_6', title: 'Support column WIP limits', isCompleted: false, order: 1 },
    ],
    dependencyIds: ['task_redux_store'],
    order: 2,
    createdAt: daysFromNowIso(-5),
    updatedAt: daysFromNowIso(0),
    completedAt: null,
  },
  {
    id: 'task_dashboard_charts',
    projectId: 'proj_growth',
    title: 'Create weekly completion & priority charts',
    description:
      'Use **Recharts** with responsive containers and theme-aware tooltips to visualize velocity.',
    priority: 'medium',
    status: 'todo',
    labels: ['analytics', 'charts'],
    dueDate: daysFromNowIso(5),
    reminderAt: null,
    subtasks: [],
    dependencyIds: [],
    order: 3,
    createdAt: daysFromNowIso(-4),
    updatedAt: daysFromNowIso(-1),
    completedAt: null,
  },
  {
    id: 'task_audit_perf',
    projectId: 'proj_platform',
    title: 'Profile bundle chunks & memoized selectors',
    description: 'Inspect production build output and ensure route transitions avoid redundant re-renders.',
    priority: 'low',
    status: 'backlog',
    labels: ['performance'],
    dueDate: daysFromNowIso(-3),
    reminderAt: null,
    subtasks: [],
    dependencyIds: [],
    order: 4,
    createdAt: daysFromNowIso(-8),
    updatedAt: daysFromNowIso(-6),
    completedAt: null,
  },
  {
    id: 'task_saved_filters',
    projectId: 'proj_growth',
    title: 'Add saved filter configurations',
    description: 'Allow users to save, apply, and delete multi-facet filter presets.',
    priority: 'medium',
    status: 'in_review',
    labels: ['filters', 'ux'],
    dueDate: daysFromNowIso(2),
    reminderAt: null,
    subtasks: [
      { id: 'sub_7', title: 'Add debounced search hook', isCompleted: true, order: 0 },
      { id: 'sub_8', title: 'Persist presets to storage', isCompleted: false, order: 1 },
    ],
    dependencyIds: [],
    order: 5,
    createdAt: daysFromNowIso(-3),
    updatedAt: daysFromNowIso(0),
    completedAt: null,
  },
];

export const SEED_ACTIVITIES: readonly ActivityEvent[] = [
  {
    id: 'act_seed_1',
    taskId: 'task_redux_store',
    type: 'status_changed',
    message: 'Marked "Wire normalized Redux Toolkit store & persistence" as Completed',
    timestamp: daysFromNowIso(0),
  },
  {
    id: 'act_seed_2',
    taskId: 'task_kanban_dnd',
    type: 'created',
    message: 'Created task "Build accessible Kanban drag-and-drop board"',
    timestamp: daysFromNowIso(-5),
  },
  {
    id: 'act_seed_3',
    taskId: 'task_design_system',
    type: 'status_changed',
    message: 'Marked "Finalize accessible design system tokens" as Completed',
    timestamp: daysFromNowIso(-2),
  },
];

export function buildSeedState() {
  return {
    tasks: tasksAdapter.setAll(tasksAdapter.getInitialState(), SEED_TASKS),
    projects: projectsAdapter.setAll(projectsAdapter.getInitialState(), SEED_PROJECTS),
    activity: { items: [...SEED_ACTIVITIES] },
    board: { columns: [...DEFAULT_BOARD_COLUMNS] },
  };
}
