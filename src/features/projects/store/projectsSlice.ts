import { createEntityAdapter, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { nowIso } from '@/shared/lib';
import type { EntityId, Project } from '@/shared/types';

export const projectsAdapter = createEntityAdapter<Project>({
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

const initialState = projectsAdapter.getInitialState();

export const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    projectAdded(state, action: PayloadAction<Project>) {
      projectsAdapter.addOne(state, action.payload);
    },
    projectUpdated(
      state,
      action: PayloadAction<{ id: EntityId; changes: Partial<Omit<Project, 'id'>> }>,
    ) {
      const { id, changes } = action.payload;
      if (!state.entities[id]) return;
      projectsAdapter.updateOne(state, {
        id,
        changes: { ...changes, updatedAt: nowIso() },
      });
    },
    projectArchiveToggled(state, action: PayloadAction<EntityId>) {
      const project = state.entities[action.payload];
      if (!project) return;
      project.isArchived = !project.isArchived;
      project.updatedAt = nowIso();
    },
    projectDeleted(state, action: PayloadAction<EntityId>) {
      projectsAdapter.removeOne(state, action.payload);
    },
  },
});

export const { projectAdded, projectUpdated, projectArchiveToggled, projectDeleted } =
  projectsSlice.actions;

export const projectsReducer = projectsSlice.reducer;
