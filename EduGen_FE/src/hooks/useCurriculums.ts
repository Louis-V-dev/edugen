import { useCallback, useState } from 'react';
import { curriculumService } from '../services/curriculumService';
import type { CurriculumResponse, CurriculumRequest } from '../types/curriculum';

export const useCurriculums = () => {
  const [curriculums, setCurriculums] = useState<CurriculumResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCurriculums = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await curriculumService.getCurriculums();
      setCurriculums(data || []);
    } catch (err) {
      console.error('Error fetching curriculums:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách giáo trình';
      setError(message);
      setCurriculums([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchCurriculumsByGradeId = useCallback(async (gradeId: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await curriculumService.getCurriculumsByGradeId(gradeId);
      setCurriculums(data || []);
    } catch (err) {
      console.error('Error fetching curriculums by grade:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách giáo trình';
      setError(message);
      setCurriculums([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchCurriculum = useCallback(async (id: number): Promise<CurriculumResponse | null> => {
    try {
      const data = await curriculumService.getCurriculum(id);
      return data;
    } catch (err) {
      console.error('Error fetching curriculum:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải giáo trình';
      setError(message);
      return null;
    }
  }, []);

  const createCurriculum = useCallback(async (data: CurriculumRequest): Promise<CurriculumResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const created = await curriculumService.createCurriculum(data);
      await fetchCurriculums(); // Refresh list
      return created;
    } catch (err) {
      console.error('Error creating curriculum:', err);
      const message = err instanceof Error ? err.message : 'Không thể tạo giáo trình';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchCurriculums]);

  const updateCurriculum = useCallback(async (id: number, data: CurriculumRequest): Promise<CurriculumResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await curriculumService.updateCurriculum(id, data);
      await fetchCurriculums(); // Refresh list
      return updated;
    } catch (err) {
      console.error('Error updating curriculum:', err);
      const message = err instanceof Error ? err.message : 'Không thể cập nhật giáo trình';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchCurriculums]);

  const deleteCurriculum = useCallback(async (id: number): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await curriculumService.deleteCurriculum(id);
      await fetchCurriculums(); // Refresh list
    } catch (err) {
      console.error('Error deleting curriculum:', err);
      const message = err instanceof Error ? err.message : 'Không thể xóa giáo trình';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [fetchCurriculums]);

  const restoreCurriculum = useCallback(async (id: number): Promise<CurriculumResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const restored = await curriculumService.restoreCurriculum(id);
      await fetchCurriculums(); // Refresh list
      return restored;
    } catch (err) {
      console.error('Error restoring curriculum:', err);
      const message = err instanceof Error ? err.message : 'Không thể khôi phục giáo trình';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchCurriculums]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    curriculums,
    isLoading,
    error,
    fetchCurriculums,
    fetchCurriculumsByGradeId,
    fetchCurriculum,
    createCurriculum,
    updateCurriculum,
    deleteCurriculum,
    restoreCurriculum,
    clearError,
  };
};


