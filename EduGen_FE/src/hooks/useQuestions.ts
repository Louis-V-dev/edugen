import { useCallback, useState } from 'react';
import { questionService } from '../services/questionService';
import type { ApiResponse, Question } from '../types';
import type {
  SearchQuestionsParams,
  CreateQuestionPayload,
  UpdateQuestionPayload,
  PageResponse,
} from '../services/questionService';

interface QuestionParams {
  keyword?: string;
  page?: number;
  size?: number;
  questionType?: string;
  levelId?: number;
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
  const [currentGradeId, setCurrentGradeId] = useState<number | undefined>(undefined);

  const fetchQuestions = useCallback(
    async (params?: QuestionParams & { gradeId?: number | null }) => {
    setIsLoading(true);
    setError(null);
    try {
      const gradeIdParam =
        params?.gradeId !== undefined
          ? params.gradeId ?? undefined
          : currentGradeId !== undefined
          ? currentGradeId
          : undefined;

      const searchParams: SearchQuestionsParams = {
        keyword: params?.keyword ?? keyword ?? '',
        page: params?.page ?? page ?? 0,
        size: params?.size ?? size ?? 10,
        gradeId: gradeIdParam,
        questionType: params?.questionType,
        levelId: params?.levelId,
      };
      
      console.log('Fetching questions with params:', searchParams);
      const response = await questionService.searchQuestions(searchParams);
      console.log('Search questions response:', response);
      
      // Response from axios is AxiosResponse<ApiResponse<PageResponse<Question>>>
      // So we access: response.data (ApiResponse), response.data.data (PageResponse), response.data.data.data (Question[])
      if (response.data?.success && response.data.data) {
        // Backend returns PageResponse<T> with structure: { data: T[], page, size, totalElements, totalPages, last }
        const pageResponse = response.data.data as PageResponse<Question>;
        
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
        setCurrentGradeId(gradeIdParam);
        
        if (params?.keyword !== undefined) {
          setKeyword(params.keyword);
        }
      } else {
        console.error('Failed to fetch questions:', response);
        setError(response.data?.message || 'Không thể tải danh sách câu hỏi');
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
  },
    [keyword, page, size, currentGradeId],
  );

  const fetchQuestion = useCallback(async (id: number): Promise<ApiResponse<Question>> => {
    try {
      const response = await questionService.getQuestion(id);
      if (response.data?.success && response.data.data) {
        return {
          success: true,
          data: response.data.data,
          message: response.data.message,
        };
      }
      return {
        success: false,
        data: {} as Question,
        message: response.data?.message || 'Không thể tải câu hỏi',
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Đã xảy ra lỗi';
      return {
        success: false,
        data: {} as Question,
        message,
      };
    }
  }, []);

  const createQuestion = useCallback(async (questionData: CreateQuestionPayload): Promise<ApiResponse<void>> => {
    try {
      const response = await questionService.createQuestion(questionData);
      if (response.data?.success) {
        return {
          success: true,
          data: undefined,
          message: response.data.message,
        };
      }
      return {
        success: false,
        data: undefined,
        message: response.data?.message || 'Không thể tạo câu hỏi',
      };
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

  const updateQuestion = useCallback(async (id: number, questionData: UpdateQuestionPayload): Promise<ApiResponse<void>> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await questionService.updateQuestion(id, questionData);
      if (response.data?.success) {
        await fetchQuestions({ keyword, page, size });
        return {
          success: true,
          data: undefined,
          message: response.data.message,
        };
      }
      return {
        success: false,
        data: undefined,
        message: response.data?.message || 'Không thể cập nhật câu hỏi',
      };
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

  const deleteQuestion = useCallback(
    async (id: number): Promise<ApiResponse<void>> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await questionService.deleteQuestion(id);
      if (response.data?.success) {
        await fetchQuestions({ keyword, page, size, gradeId: currentGradeId });
        return {
          success: true,
          data: undefined,
          message: response.data.message,
        };
      }
      return {
        success: false,
        data: undefined,
        message: response.data?.message || 'Không thể xóa câu hỏi',
      };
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
  },
    [keyword, page, size, fetchQuestions, currentGradeId],
  );

  const restoreQuestion = useCallback(
    async (id: number): Promise<ApiResponse<void>> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await questionService.restoreQuestion(id);
      if (response.data?.success) {
        await fetchQuestions({ keyword, page, size, gradeId: currentGradeId });
        return {
          success: true,
          data: undefined,
          message: response.data.message,
        };
      }
      return {
        success: false,
        data: undefined,
        message: response.data?.message || 'Không thể khôi phục câu hỏi',
      };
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
  },
    [keyword, page, size, fetchQuestions, currentGradeId],
  );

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

