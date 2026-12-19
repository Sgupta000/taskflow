import {
  createEntityAdapter,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { createId, nowIso } from '@/shared/lib';
import type { EntityId, Task, TaskPriority, TaskStatus } from '@/shared/types';

export const tasksAdapter = createEntityAdapter<Task>({
  sortComparer: (a, b) => a.order - b.order,
});

const initialState = tasksAdapter.getInitialState();

export interface TaskMovePayload {
  readonly taskId: EntityId;
  readonly targetStatus: TaskStatus;
  readonly targetOrder: number;
}

export const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    taskAdded(state, action: PayloadAction<Task>) {
      tasksAdapter.addOne(state, action.payload);
    },
    taskUpdated(state, action: PayloadAction<{ id: EntityId; changes: Partial<Omit<Task, 'id'>> }>) {
      const { id, changes } = action.payload;
      const existing = state.entities[id];
      if (!existing) return;

      const timestamp = nowIso();
      const nextStatus = changes.status ?? existing.status;
      const completedAt =
        nextStatus === 'completed'
          ? (existing.completedAt ?? timestamp)
          : null;

      tasksAdapter.updateOne(state, {
        id,
        changes: {
          ...changes,
          updatedAt: timestamp,
          completedAt,
        },
      });
    },
    taskDeleted(state, action: PayloadAction<EntityId>) {
      const deletedId = action.payload;
      tasksAdapter.removeOne(state, deletedId);

      // Scrub dangling dependency references across remaining tasks.
      for (const id of state.ids) {
        const task = state.entities[id];
        if (task && task.dependencyIds.includes(deletedId)) {
          task.dependencyIds = task.dependencyIds.filter((depId) => depId !== deletedId);
        }
      }
    },
    taskStatusToggled(state, action: PayloadAction<EntityId>) {
      const task = state.entities[action.payload];
      if (!task) return;

      const timestamp = nowIso();
      const nextStatus: TaskStatus = task.status === 'completed' ? 'todo' : 'completed';
      task.status = nextStatus;
      task.updatedAt = timestamp;
      task.completedAt = nextStatus === 'completed' ? timestamp : null;
    },
    taskMoved(state, action: PayloadAction<TaskMovePayload>) {
      const { taskId, targetStatus, targetOrder } = action.payload;
      const task = state.entities[taskId];
      if (!task) return;

      const timestamp = nowIso();
      const wasCompleted = task.status === 'completed';
      task.status = targetStatus;
      task.order = targetOrder;
      task.updatedAt = timestamp;
      task.completedAt =
        targetStatus === 'completed'
          ? wasCompleted
            ? task.completedAt
            : timestamp
          : null;
    },
    subtaskAdded(state, action: PayloadAction<{ taskId: EntityId; title: string }>) {
      const { taskId, title } = action.payload;
      const task = state.entities[taskId];
      if (!task) return;

      const trimmed = title.trim();
      if (!trimmed) return;

      task.subtasks = [
        ...task.subtasks,
        { id: createId('sub'), title: trimmed, isCompleted: false, order: task.subtasks.length },
      ];
      task.updatedAt = nowIso();
    },
    subtaskToggled(state, action: PayloadAction<{ taskId: EntityId; subtaskId: EntityId }>) {
      const { taskId, subtaskId } = action.payload;
      const task = state.entities[taskId];
      if (!task) return;

      task.subtasks = task.subtasks.map((sub) =>
        sub.id === subtaskId ? { ...sub, isCompleted: !sub.isCompleted } : sub,
      );
      task.updatedAt = nowIso();
    },
    subtaskDeleted(state, action: PayloadAction<{ taskId: EntityId; subtaskId: EntityId }>) {
      const { taskId, subtaskId } = action.payload;
      const task = state.entities[taskId];
      if (!task) return;

      task.subtasks = task.subtasks.filter((sub) => sub.id !== subtaskId);
      task.updatedAt = nowIso();
    },
    bulkStatusUpdated(
      state,
      action: PayloadAction<{ ids: readonly EntityId[]; status: TaskStatus }>,
    ) {
      const { ids, status } = action.payload;
      const timestamp = nowIso();
      for (const id of ids) {
        const task = state.entities[id];
        if (!task) continue;
        task.status = status;
        task.updatedAt = timestamp;
        task.completedAt = status === 'completed' ? (task.completedAt ?? timestamp) : null;
      }
    },
    bulkPriorityUpdated(
      state,
      action: PayloadAction<{ ids: readonly EntityId[]; priority: TaskPriority }>,
    ) {
      const { ids, priority } = action.payload;
      const timestamp = nowIso();
      for (const id of ids) {
        const task = state.entities[id];
        if (!task) continue;
        task.priority = priority;
        task.updatedAt = timestamp;
      }
    },
    bulkDeleted(state, action: PayloadAction<readonly EntityId[]>) {
      const idSet = new Set(action.payload);
      tasksAdapter.removeMany(state, action.payload);

      for (const id of state.ids) {
        const task = state.entities[id];
        if (task && task.dependencyIds.some((depId) => idSet.has(depId))) {
          task.dependencyIds = task.dependencyIds.filter((depId) => !idSet.has(depId));
        }
      }
    },
    projectUnlinked(state, action: PayloadAction<EntityId>) {
      const removedProjectId = action.payload;
      for (const id of state.ids) {
        const task = state.entities[id];
        if (task && task.projectId === removedProjectId) {
          task.projectId = null;
        }
      }
    },
  },
});

export const {
  taskAdded,
  taskUpdated,
  taskDeleted,
  taskStatusToggled,
  taskMoved,
  subtaskAdded,
  subtaskToggled,
  subtaskDeleted,
  bulkStatusUpdated,
  bulkPriorityUpdated,
  bulkDeleted,
  projectUnlinked,
} = tasksSlice.actions;

export const tasksReducer = tasksSlice.reducer;
