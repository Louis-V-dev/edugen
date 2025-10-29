import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../store';
import { useCallback } from 'react';
import {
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
} from '../store/slices/lessonPlanSlice';
import { apiClient } from '../services/api';
import type { LessonPlan, LessonPlanFilters } from '../types';
import { useAppSelector } from './useTypedSelector';

interface LessonPlanState {
  lessonPlans: LessonPlan[];
  currentLessonPlan: LessonPlan | null;
  filters: LessonPlanFilters;
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  limit: number;
}

export const useLessonPlans = () => {
  const dispatch = useDispatch<AppDispatch>();
  const lessonPlanState = useAppSelector((state) => state.lessonPlans) as LessonPlanState;
  const { lessonPlans, currentLessonPlan, filters, isLoading, error, total, page, limit } = lessonPlanState;

  const fetchLessonPlans = useCallback(async (params?: {
    page?: number;
    limit?: number;
    subject?: string;
    grade?: string;
    status?: string;
  }) => {
    dispatch(setLoading(true));
    try {
      const response = await apiClient.getLessonPlans(params);
      if (response.success) {
        dispatch(setLessonPlans({
          lessonPlans: response.data.data,
          total: response.data.total,
        }));
        return { success: true };
      } else {
        dispatch(setError(response.error || 'Failed to fetch lesson plans'));
        return { success: false, error: response.error };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch lesson plans';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    }
  }, [dispatch]);

  const fetchLessonPlan = useCallback(async (id: string) => {
    dispatch(setLoading(true));
    try {
      const response = await apiClient.getLessonPlan(id);
      if (response.success) {
        dispatch(setCurrentLessonPlan(response.data));
        return { success: true, data: response.data };
      } else {
        dispatch(setError(response.error || 'Failed to fetch lesson plan'));
        return { success: false, error: response.error };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch lesson plan';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    }
  }, [dispatch]);

  const createLessonPlan = useCallback(async (lessonPlan: Omit<LessonPlan, 'id' | 'createdAt' | 'updatedAt'>) => {
    dispatch(setLoading(true));
    try {
      const response = await apiClient.createLessonPlan(lessonPlan);
      if (response.success) {
        dispatch(addLessonPlan(response.data));
        return { success: true, data: response.data };
      } else {
        dispatch(setError(response.error || 'Failed to create lesson plan'));
        return { success: false, error: response.error };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create lesson plan';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    }
  }, [dispatch]);

  const updateLessonPlanById = useCallback(async (id: string, lessonPlan: Partial<LessonPlan>) => {
    dispatch(setLoading(true));
    try {
      const response = await apiClient.updateLessonPlan(id, lessonPlan);
      if (response.success) {
        dispatch(updateLessonPlan(response.data));
        return { success: true, data: response.data };
      } else {
        dispatch(setError(response.error || 'Failed to update lesson plan'));
        return { success: false, error: response.error };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update lesson plan';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    }
  }, [dispatch]);

  const deleteLessonPlanById = useCallback(async (id: string) => {
    dispatch(setLoading(true));
    try {
      const response = await apiClient.deleteLessonPlan(id);
      if (response.success) {
        dispatch(deleteLessonPlan(id));
        return { success: true };
      } else {
        dispatch(setError(response.error || 'Failed to delete lesson plan'));
        return { success: false, error: response.error };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete lesson plan';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    }
  }, [dispatch]);

  const applyFilters = useCallback((newFilters: LessonPlanFilters) => {
    dispatch(setFilters(newFilters));
  }, [dispatch]);

  const changePage = useCallback((newPage: number) => {
    dispatch(setPage(newPage));
  }, [dispatch]);

  const clearLessonPlanError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    lessonPlans,
    currentLessonPlan,
    filters,
    isLoading,
    error,
    total,
    page,
    limit,
    fetchLessonPlans,
    fetchLessonPlan,
    createLessonPlan,
    updateLessonPlan: updateLessonPlanById,
    deleteLessonPlan: deleteLessonPlanById,
    applyFilters,
    changePage,
    clearError: clearLessonPlanError,
  };
};
