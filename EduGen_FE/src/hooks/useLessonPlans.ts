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
import type { LessonPlan, LessonPlanFilters, LessonPlanPayload } from '../types';
import { mapLessonPlanFromDto } from '../utils/lessonPlans';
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
  totalPages: number;
}

export const useLessonPlans = () => {
  const dispatch = useDispatch<AppDispatch>();
  const lessonPlanState = useAppSelector((state) => state.lessonPlans) as LessonPlanState;
  const { lessonPlans, currentLessonPlan, filters, isLoading, error, total, page, limit, totalPages } = lessonPlanState;

  const fetchLessonPlans = useCallback(async (params?: {
    page?: number;
    limit?: number;
    grade?: string;
    status?: string;
  }) => {
    dispatch(setLoading(true));
    try {
      const response = await apiClient.getLessonPlans(params);
      if (response.success) {
        const payload = response.data;
        const lessons = (payload?.data ?? []).map(mapLessonPlanFromDto);
        dispatch(setLessonPlans({
          lessonPlans: lessons,
          total: payload?.total ?? lessons.length,
          page: payload?.page ?? params?.page ?? 1,
          limit: payload?.limit ?? params?.limit ?? 10,
          totalPages: payload?.totalPages ?? 1,
        }));
        return { success: true };
      }

      const errorMessage = response.error || response.message || 'Failed to fetch lesson plans';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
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
        const dto = mapLessonPlanFromDto(response.data);
        dispatch(setCurrentLessonPlan(dto));
        return { success: true, data: dto };
      }

      const errorMessage = response.error || response.message || 'Failed to fetch lesson plan';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch lesson plan';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    }
  }, [dispatch]);

  const createLessonPlan = useCallback(async (lessonPlan: LessonPlanPayload) => {
    dispatch(setLoading(true));
    try {
      const response = await apiClient.createLessonPlan(lessonPlan);
      if (response.success) {
        const dto = mapLessonPlanFromDto(response.data);
        dispatch(addLessonPlan(dto));
        return { success: true, data: dto };
      }

      const errorMessage = response.error || response.message || 'Failed to create lesson plan';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create lesson plan';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    }
  }, [dispatch]);

  const updateLessonPlanById = useCallback(async (id: string, lessonPlan: LessonPlanPayload) => {
    dispatch(setLoading(true));
    try {
      const response = await apiClient.updateLessonPlan(id, lessonPlan);
      if (response.success) {
        const dto = mapLessonPlanFromDto(response.data);
        dispatch(updateLessonPlan(dto));
        return { success: true, data: dto };
      }

      const errorMessage = response.error || response.message || 'Failed to update lesson plan';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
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
      }

      const errorMessage = response.error || response.message || 'Failed to delete lesson plan';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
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
    totalPages,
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
