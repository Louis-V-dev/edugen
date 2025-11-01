import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '../services/api';
import type { ApiResponse, PaginatedResponse, Question } from '../types';

interface QuestionParams {
  keyword?: string;
  page?: number;
  size?: number;
}

interface QuestionListResponse {
  page: number;
  size: number;
  totalPages: number;
  totalElements: number;
  data: Question[];
}

export const useQuestions = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [keyword, setKeyword] = useState('');

  const fetchQuestions = useCallback(async (params?: QuestionParams) => {
    setIsLoading(true);
    setError(null);
    try {
      // Check if user is authenticated
      const token = typeof window !== 'undefined' ? window.localStorage.getItem('access_token') : null;
      if (!token) {
        const errorMsg = 'Bạn cần đăng nhập để truy cập tính năng này. Vui lòng đăng nhập với tài khoản ADMIN hoặc TEACHER.';
        setError(errorMsg);
        console.error('No access token found');
        setIsLoading(false);
        return;
      }

      const searchParams = {
        keyword: params?.keyword ?? keyword ?? '',
        page: params?.page ?? page ?? 0,
        size: params?.size ?? size ?? 10,
      };
      
      console.log('Fetching questions with params:', searchParams);
      const response = await apiClient.searchQuestions(searchParams);
      console.log('Search questions response:', response);
      
      if (response.success && response.data) {
        // Backend returns PageResponse<T> with structure: { data: T[], page, size, totalElements, totalPages, last }
        const pageResponse = response.data as any;
        
        const questionsData = pageResponse.data || [];
        const totalElements = pageResponse.totalElements || 0;
        const currentPage = pageResponse.page ?? (params?.page ?? page ?? 0);
        const currentSize = pageResponse.size ?? (params?.size ?? size ?? 10);
        const totalPagesCount = pageResponse.totalPages || 0;
        
        console.log('Parsed data:', { questionsData, totalElements, currentPage, totalPagesCount });
        
        setQuestions(questionsData);
        setTotal(totalElements);
        setPage(currentPage);
        setSize(currentSize);
        setTotalPages(totalPagesCount);
        
        if (params?.keyword !== undefined) {
          setKeyword(params.keyword);
        }
      } else {
        console.error('Failed to fetch questions:', response);
        setError(response.message || 'Không thể tải danh sách câu hỏi');
        setQuestions([]);
      }
    } catch (err) {
      console.error('Error fetching questions:', err);
      const message = err instanceof Error ? err.message : 'Đã xảy ra lỗi';
      setError(message);
      setQuestions([]);
    } finally {
      setIsLoading(false);
    }
  }, [keyword, page, size]);

  const fetchQuestion = useCallback(async (id: string): Promise<ApiResponse<Question>> => {
    try {
      const response = await apiClient.getQuestion(id);
      return response;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Đã xảy ra lỗi';
      return {
        success: false,
        data: {} as Question,
        message,
      };
    }
  }, []);

  const createQuestion = useCallback(async (questionData: any): Promise<ApiResponse<void>> => {
    try {
      const response = await apiClient.createQuestion(questionData);
      // Don't auto-refresh here, let the component handle it to avoid double refresh
      return response;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Đã xảy ra lỗi';
      setError(message);
      return {
        success: false,
        data: undefined,
        message,
      };
    }
  }, []);

  const updateQuestion = useCallback(async (id: string, questionData: any): Promise<ApiResponse<void>> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.updateQuestion(id, questionData);
      if (response.success) {
        await fetchQuestions({ keyword, page, size });
      }
      return response;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Đã xảy ra lỗi';
      setError(message);
      return {
        success: false,
        data: undefined,
        message,
      };
    } finally {
      setIsLoading(false);
    }
  }, [keyword, page, size, fetchQuestions]);

  const deleteQuestion = useCallback(async (id: string): Promise<ApiResponse<void>> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.deleteQuestion(id);
      if (response.success) {
        await fetchQuestions({ keyword, page, size });
      }
      return response;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Đã xảy ra lỗi';
      setError(message);
      return {
        success: false,
        data: undefined,
        message,
      };
    } finally {
      setIsLoading(false);
    }
  }, [keyword, page, size, fetchQuestions]);

  const restoreQuestion = useCallback(async (id: string): Promise<ApiResponse<void>> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.restoreQuestion(id);
      if (response.success) {
        await fetchQuestions({ keyword, page, size });
      }
      return response;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Đã xảy ra lỗi';
      setError(message);
      return {
        success: false,
        data: undefined,
        message,
      };
    } finally {
      setIsLoading(false);
    }
  }, [keyword, page, size, fetchQuestions]);

  const changePage = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const changeSize = useCallback((newSize: number) => {
    setSize(newSize);
    setPage(0);
  }, []);

  const search = useCallback((searchKeyword: string) => {
    setKeyword(searchKeyword);
    setPage(0);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    questions,
    isLoading,
    error,
    total,
    page,
    size,
    totalPages,
    keyword,
    fetchQuestions,
    fetchQuestion,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    restoreQuestion,
    changePage,
    changeSize,
    search,
    clearError,
  };
};

