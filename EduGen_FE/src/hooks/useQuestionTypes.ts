import { useCallback, useState } from 'react';
import { questionTypeService } from '../services/questionTypeService';
import type { QuestionTypeResponse } from '../types/question-type';
import type { QuestionTypeRequest } from '../services/questionTypeService';

export const useQuestionTypes = () => {
  const [questionTypes, setQuestionTypes] = useState<QuestionTypeResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchQuestionTypes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await questionTypeService.getQuestionTypes();
      setQuestionTypes(data || []);
    } catch (err) {
      console.error('Error fetching question types:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách loại câu hỏi';
      setError(message);
      setQuestionTypes([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchQuestionType = useCallback(async (id: number): Promise<QuestionTypeResponse | null> => {
    try {
      const data = await questionTypeService.getQuestionType(id);
      return data;
    } catch (err) {
      console.error('Error fetching question type:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải loại câu hỏi';
      setError(message);
      return null;
    }
  }, []);

  const createQuestionType = useCallback(async (data: QuestionTypeRequest): Promise<QuestionTypeResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const created = await questionTypeService.createQuestionType(data);
      await fetchQuestionTypes(); // Refresh list
      return created;
    } catch (err) {
      console.error('Error creating question type:', err);
      const message = err instanceof Error ? err.message : 'Không thể tạo loại câu hỏi';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchQuestionTypes]);

  const updateQuestionType = useCallback(async (id: number, data: QuestionTypeRequest): Promise<QuestionTypeResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await questionTypeService.updateQuestionType(id, data);
      await fetchQuestionTypes(); // Refresh list
      return updated;
    } catch (err) {
      console.error('Error updating question type:', err);
      const message = err instanceof Error ? err.message : 'Không thể cập nhật loại câu hỏi';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchQuestionTypes]);

  const deleteQuestionType = useCallback(async (id: number): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await questionTypeService.deleteQuestionType(id);
      await fetchQuestionTypes(); // Refresh list
    } catch (err) {
      console.error('Error deleting question type:', err);
      const message = err instanceof Error ? err.message : 'Không thể xóa loại câu hỏi';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [fetchQuestionTypes]);

  const restoreQuestionType = useCallback(async (id: number): Promise<QuestionTypeResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const restored = await questionTypeService.restoreQuestionType(id);
      await fetchQuestionTypes(); // Refresh list
      return restored;
    } catch (err) {
      console.error('Error restoring question type:', err);
      const message = err instanceof Error ? err.message : 'Không thể khôi phục loại câu hỏi';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchQuestionTypes]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    questionTypes,
    isLoading,
    error,
    fetchQuestionTypes,
    fetchQuestionType,
    createQuestionType,
    updateQuestionType,
    deleteQuestionType,
    restoreQuestionType,
    clearError,
  };
};
