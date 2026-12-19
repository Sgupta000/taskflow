import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ActivityEvent, EntityId } from '@/shared/types';

const MAX_ACTIVITY_EVENTS = 250;

export interface ActivityState {
  readonly items: readonly ActivityEvent[];
}

const initialState: ActivityState = {
  items: [],
};

export const activitySlice = createSlice({
  name: 'activity',
  initialState,
  reducers: {
    activityAdded(state, action: PayloadAction<ActivityEvent>) {
      state.items.unshift(action.payload);
      if (state.items.length > MAX_ACTIVITY_EVENTS) {
        state.items.length = MAX_ACTIVITY_EVENTS;
      }
    },
    activitiesClearedForTask(state, action: PayloadAction<EntityId>) {
      state.items = state.items.filter((item) => item.taskId !== action.payload);
    },
  },
});

export const { activityAdded, activitiesClearedForTask } = activitySlice.actions;
export const activityReducer = activitySlice.reducer;
