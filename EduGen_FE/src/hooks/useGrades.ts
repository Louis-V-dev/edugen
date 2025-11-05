import { useCallback, useState } from 'react';
import { gradeService } from '../services/gradeService';
import type { GradeResponse } from '../types/grade';
import type { GradeRequest } from '../services/gradeService';

export const useGrades = () => {
  const [grades, setGrades] = useState<GradeResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGrades = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await gradeService.getGrades();
      setGrades(data || []);
    } catch (err) {
      console.error('Error fetching grades:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách khối lớp';
      setError(message);
      setGrades([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchGrade = useCallback(async (id: number): Promise<GradeResponse | null> => {
    try {
      const data = await gradeService.getGrade(id);
      return data;
    } catch (err) {
      console.error('Error fetching grade:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải khối lớp';
      setError(message);
      return null;
    }
  }, []);

  const createGrade = useCallback(async (data: GradeRequest): Promise<GradeResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const created = await gradeService.createGrade(data);
      await fetchGrades(); // Refresh list
      return created;
    } catch (err) {
      console.error('Error creating grade:', err);
      const message = err instanceof Error ? err.message : 'Không thể tạo khối lớp';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchGrades]);

  const updateGrade = useCallback(async (id: number, data: GradeRequest): Promise<GradeResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await gradeService.updateGrade(id, data);
      await fetchGrades(); // Refresh list
      return updated;
    } catch (err) {
      console.error('Error updating grade:', err);
      const message = err instanceof Error ? err.message : 'Không thể cập nhật khối lớp';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchGrades]);

  const deleteGrade = useCallback(async (id: number): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await gradeService.deleteGrade(id);
      await fetchGrades(); // Refresh list
    } catch (err) {
      console.error('Error deleting grade:', err);
      const message = err instanceof Error ? err.message : 'Không thể xóa khối lớp';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [fetchGrades]);

  const restoreGrade = useCallback(async (id: number): Promise<GradeResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const restored = await gradeService.restoreGrade(id);
      await fetchGrades(); // Refresh list
      return restored;
    } catch (err) {
      console.error('Error restoring grade:', err);
      const message = err instanceof Error ? err.message : 'Không thể khôi phục khối lớp';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchGrades]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    grades,
    isLoading,
    error,
    fetchGrades,
    fetchGrade,
    createGrade,
    updateGrade,
    deleteGrade,
    restoreGrade,
    clearError,
  };
};

