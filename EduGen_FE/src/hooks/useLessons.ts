import { useCallback, useState } from 'react';
import { lessonService } from '../services/lessonService';
import type { LessonResponse, LessonRequest } from '../types';

export const useLessons = () => {
  const [lessons, setLessons] = useState<LessonResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLessons = useCallback(async (gradeId?: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await lessonService.getLessons(gradeId);
      setLessons(data || []);
    } catch (err) {
      console.error('Error fetching lessons:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách bài học';
      setError(message);
      setLessons([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchLesson = useCallback(async (id: number): Promise<LessonResponse | null> => {
    try {
      const data = await lessonService.getLesson(id);
      return data;
    } catch (err) {
      console.error('Error fetching lesson:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải bài học';
      setError(message);
      return null;
    }
  }, []);

  const createLesson = useCallback(async (data: LessonRequest): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      await lessonService.createLesson(data);
      await fetchLessons();
      return true;
    } catch (err) {
      console.error('Error creating lesson:', err);
      const message = err instanceof Error ? err.message : 'Không thể tạo bài học';
      setError(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [fetchLessons]);

  const updateLesson = useCallback(async (id: number, data: LessonRequest): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      await lessonService.updateLesson(id, data);
      await fetchLessons();
      return true;
    } catch (err) {
      console.error('Error updating lesson:', err);
      const message = err instanceof Error ? err.message : 'Không thể cập nhật bài học';
      setError(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [fetchLessons]);

  const deleteLesson = useCallback(async (id: number): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await lessonService.deleteLesson(id);
      await fetchLessons();
    } catch (err) {
      console.error('Error deleting lesson:', err);
      const message = err instanceof Error ? err.message : 'Không thể xóa bài học';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [fetchLessons]);

  const restoreLesson = useCallback(async (id: number): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      await lessonService.restoreLesson(id);
      await fetchLessons();
      return true;
    } catch (err) {
      console.error('Error restoring lesson:', err);
      const message = err instanceof Error ? err.message : 'Không thể khôi phục bài học';
      setError(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [fetchLessons]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    lessons,
    isLoading,
    error,
    fetchLessons,
    fetchLesson,
    createLesson,
    updateLesson,
    deleteLesson,
    restoreLesson,
    clearError,
  };
};

