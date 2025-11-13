import { useCallback, useState } from 'react';
import { studentAnswerService, type StudentAnswerRequest, type StudentAnswerResponse } from '../services/studentAnswerService';
import type { ApiResponse } from '../types/api';

export const useStudentAnswers = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Lưu hoặc cập nhật câu trả lời của học sinh
   */
  const saveAnswer = useCallback(async (data: StudentAnswerRequest): Promise<ApiResponse<StudentAnswerResponse>> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await studentAnswerService.saveAnswer(data);
      if (response.status >= 400 || !response.data?.success) {
        const errorMessage = response.data?.message || 'Không thể lưu câu trả lời';
        setError(errorMessage);
        throw new Error(errorMessage);
      }
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Không thể lưu câu trả lời';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Lấy câu trả lời của học sinh cho một câu hỏi trong một session
   */
  const getAnswer = useCallback(async (
    questionId: number,
    sessionId: string
  ): Promise<StudentAnswerResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await studentAnswerService.getAnswer(questionId, sessionId);
      if (response.status >= 400 || !response.data?.success) {
        // Không tìm thấy câu trả lời không phải là lỗi, có thể học sinh chưa trả lời
        if (response.status === 404) {
          return null;
        }
        const errorMessage = response.data?.message || 'Không thể lấy câu trả lời';
        setError(errorMessage);
        return null;
      }
      return response.data.data || null;
    } catch (err) {
      // Không tìm thấy câu trả lời không phải là lỗi
      if (err instanceof Error && err.message.includes('404')) {
        return null;
      }
      const errorMessage = err instanceof Error ? err.message : 'Không thể lấy câu trả lời';
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Lấy tất cả câu trả lời của học sinh trong một session
   */
  const getAnswersBySession = useCallback(async (sessionId: string): Promise<StudentAnswerResponse[]> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await studentAnswerService.getAnswersBySession(sessionId);
      if (response.status >= 400 || !response.data?.success) {
        const errorMessage = response.data?.message || 'Không thể lấy danh sách câu trả lời';
        setError(errorMessage);
        return [];
      }
      return response.data.data || [];
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Không thể lấy danh sách câu trả lời';
      setError(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Lấy tất cả câu trả lời của học sinh cho một đề thi
   */
  const getAnswersByExam = useCallback(async (examId: number): Promise<StudentAnswerResponse[]> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await studentAnswerService.getAnswersByExam(examId);
      if (response.status >= 400 || !response.data?.success) {
        const errorMessage = response.data?.message || 'Không thể lấy danh sách câu trả lời';
        setError(errorMessage);
        return [];
      }
      return response.data.data || [];
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Không thể lấy danh sách câu trả lời';
      setError(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Xóa câu trả lời
   */
  const deleteAnswer = useCallback(async (id: number): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await studentAnswerService.deleteAnswer(id);
      if (response.status >= 400 || !response.data?.success) {
        const errorMessage = response.data?.message || 'Không thể xóa câu trả lời';
        setError(errorMessage);
        throw new Error(errorMessage);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Không thể xóa câu trả lời';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Xóa tất cả câu trả lời trong một session
   */
  const deleteAnswersBySession = useCallback(async (sessionId: string): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await studentAnswerService.deleteAnswersBySession(sessionId);
      if (response.status >= 400 || !response.data?.success) {
        const errorMessage = response.data?.message || 'Không thể xóa câu trả lời';
        setError(errorMessage);
        throw new Error(errorMessage);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Không thể xóa câu trả lời';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    saveAnswer,
    getAnswer,
    getAnswersBySession,
    getAnswersByExam,
    deleteAnswer,
    deleteAnswersBySession,
    isLoading,
    error,
    clearError,
  };
};

