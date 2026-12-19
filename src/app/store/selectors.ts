import { createSelector } from '@reduxjs/toolkit';
import { projectsAdapter } from '@/features/projects/store/projectsSlice';
import { tasksAdapter } from '@/features/tasks/store/tasksSlice';
import type { RootState } from './index';

const tasksSelectors = tasksAdapter.getSelectors<RootState>((state) => state.tasks);
const projectsSelectors = projectsAdapter.getSelectors<RootState>((state) => state.projects);

export const selectAllTasks = tasksSelectors.selectAll;
export const selectTaskById = tasksSelectors.selectById;
export const selectTaskEntities = tasksSelectors.selectEntities;

export const selectAllProjects = projectsSelectors.selectAll;
export const selectProjectById = projectsSelectors.selectById;

export const selectProjectMap = createSelector([selectAllProjects], (projects) => {
  return new Map(projects.map((project) => [project.id, project]));
});

export const selectActivityItems = (state: RootState) => state.activity.items;
export const selectBoardColumns = (state: RootState) => state.board.columns;
