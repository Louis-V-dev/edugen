import { useState, useCallback } from 'react';
import { lessonPlanService } from '../services/lessonPlanService';
import type { LessonPlan, LessonPlanFilters, LessonPlanPayload } from '../types';
import { mapLessonPlanFromDto } from '../utils/lessonPlans';
import type { GetLessonPlansParams } from '../services/lessonPlanService';

export const useLessonPlans = () => {
  const [lessonPlans, setLessonPlans] = useState<LessonPlan[]>([]);
  const [currentLessonPlan, setCurrentLessonPlan] = useState<LessonPlan | null>(null);
  const [filters, setFilters] = useState<LessonPlanFilters>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  const fetchLessonPlans = useCallback(async (params?: GetLessonPlansParams) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await lessonPlanService.getLessonPlans(params);
      
      if (response.status >= 400) {
        const errorMessage = response.data?.message || response.data?.errorCode || `HTTP ${response.status}: ${response.statusText}`;
        setError(errorMessage);
        setIsLoading(false);
        return { success: false, error: errorMessage };
      }

      if (response.data.success && response.data.data) {
        const payload = response.data.data;
        const lessons = (payload.data ?? []).map(mapLessonPlanFromDto);
        setLessonPlans(lessons);
        setTotal(payload.total ?? lessons.length);
        setPage(payload.page ?? params?.page ?? 1);
        setTotalPages(payload.totalPages ?? 1);
        setIsLoading(false);
        return { success: true };
      }

      const errorMessage = response.data?.message || response.data?.errorCode || 'Failed to fetch lesson plans';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch lesson plans';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    }
  }, []);

  const fetchLessonPlan = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await lessonPlanService.getLessonPlan(id);
      
      if (response.status >= 400) {
        const errorMessage = response.data?.message || response.data?.errorCode || `HTTP ${response.status}: ${response.statusText}`;
        setError(errorMessage);
        setIsLoading(false);
        return { success: false, error: errorMessage };
      }

      if (response.data.success && response.data.data) {
        const dto = mapLessonPlanFromDto(response.data.data);
        setCurrentLessonPlan(dto);
        setIsLoading(false);
        return { success: true, data: dto };
      }

      const errorMessage = response.data?.message || response.data?.errorCode || 'Failed to fetch lesson plan';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch lesson plan';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    }
  }, []);

  const createLessonPlan = useCallback(async (lessonPlan: LessonPlanPayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await lessonPlanService.createLessonPlan(lessonPlan);
      
      if (response.status >= 400) {
        const errorMessage = response.data?.message || response.data?.errorCode || `HTTP ${response.status}: ${response.statusText}`;
        setError(errorMessage);
        setIsLoading(false);
        return { success: false, error: errorMessage };
      }

      if (response.data.success && response.data.data) {
        const dto = mapLessonPlanFromDto(response.data.data);
        setLessonPlans(prev => [dto, ...prev]);
        setTotal(prev => prev + 1);
        setIsLoading(false);
        return { success: true, data: dto };
      }

      const errorMessage = response.data?.message || response.data?.errorCode || 'Failed to create lesson plan';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create lesson plan';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    }
  }, []);

  const updateLessonPlanById = useCallback(async (id: string, lessonPlan: LessonPlanPayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await lessonPlanService.updateLessonPlan(id, lessonPlan);
      
      if (response.status >= 400) {
        const errorMessage = response.data?.message || response.data?.errorCode || `HTTP ${response.status}: ${response.statusText}`;
        setError(errorMessage);
        setIsLoading(false);
        return { success: false, error: errorMessage };
      }

      if (response.data.success && response.data.data) {
        const dto = mapLessonPlanFromDto(response.data.data);
        setLessonPlans(prev => prev.map(lp => lp.id === id ? dto : lp));
        if (currentLessonPlan?.id === id) {
          setCurrentLessonPlan(dto);
        }
        setIsLoading(false);
        return { success: true, data: dto };
      }

      const errorMessage = response.data?.message || response.data?.errorCode || 'Failed to update lesson plan';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update lesson plan';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    }
  }, [currentLessonPlan]);

  const deleteLessonPlanById = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await lessonPlanService.deleteLessonPlan(id);
      
      if (response.status >= 400) {
        const errorMessage = response.data?.message || response.data?.errorCode || `HTTP ${response.status}: ${response.statusText}`;
        setError(errorMessage);
        setIsLoading(false);
        return { success: false, error: errorMessage };
      }

      if (response.data.success) {
        setLessonPlans(prev => prev.filter(lp => lp.id !== id));
        setTotal(prev => Math.max(0, prev - 1));
        if (currentLessonPlan?.id === id) {
          setCurrentLessonPlan(null);
        }
        setIsLoading(false);
        return { success: true };
      }

      const errorMessage = response.data?.message || response.data?.errorCode || 'Failed to delete lesson plan';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete lesson plan';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    }
  }, [currentLessonPlan]);

  const applyFilters = useCallback((newFilters: LessonPlanFilters) => {
    setFilters(newFilters);
    setPage(1); 
  }, []);

  const changePage = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const clearLessonPlanError = useCallback(() => {
    setError(null);
  }, []);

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
