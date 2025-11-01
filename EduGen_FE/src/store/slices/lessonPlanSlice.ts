import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { LessonPlan, LessonPlanFilters } from '../../types';

interface LessonPlanState {
  lessonPlans: LessonPlan[];
  currentLessonPlan: LessonPlan | null;
  filters: LessonPlanFilters;
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const initialState: LessonPlanState = {
  lessonPlans: [],
  currentLessonPlan: null,
  filters: {},
  isLoading: false,
  error: null,
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 0,
};

const lessonPlanSlice = createSlice({
  name: 'lessonPlans',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setLessonPlans: (state, action: PayloadAction<{ lessonPlans: LessonPlan[]; total: number; page: number; limit: number; totalPages: number }>) => {
      state.lessonPlans = action.payload.lessonPlans;
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.limit = action.payload.limit;
      state.totalPages = action.payload.totalPages;
      state.isLoading = false;
      state.error = null;
    },
    setCurrentLessonPlan: (state, action: PayloadAction<LessonPlan | null>) => {
      state.currentLessonPlan = action.payload;
    },
    addLessonPlan: (state, action: PayloadAction<LessonPlan>) => {
      state.lessonPlans.unshift(action.payload);
      state.total += 1;
    },
    updateLessonPlan: (state, action: PayloadAction<LessonPlan>) => {
      const index = state.lessonPlans.findIndex(lp => lp.id === action.payload.id);
      if (index !== -1) {
        state.lessonPlans[index] = action.payload;
      }
      if (state.currentLessonPlan?.id === action.payload.id) {
        state.currentLessonPlan = action.payload;
      }
    },
    deleteLessonPlan: (state, action: PayloadAction<string>) => {
      state.lessonPlans = state.lessonPlans.filter(lp => lp.id !== action.payload);
      state.total -= 1;
      if (state.total < 0) {
        state.total = 0;
      }
      if (state.currentLessonPlan?.id === action.payload) {
        state.currentLessonPlan = null;
      }
    },
    setFilters: (state, action: PayloadAction<LessonPlanFilters>) => {
      state.filters = action.payload;
      state.page = 1; // Reset to first page when filters change
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setLoading,
  setLessonPlans,
  setCurrentLessonPlan,
  addLessonPlan,
  updateLessonPlan,
  deleteLessonPlan,
  setFilters,
  setPage,
  setError,
  clearError,
} = lessonPlanSlice.actions;

export default lessonPlanSlice.reducer;
