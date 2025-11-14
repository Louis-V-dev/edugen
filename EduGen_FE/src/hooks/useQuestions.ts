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
  lessonId?: number | null;
  topicId?: number;
  status?: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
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
  const [currentLessonId, setCurrentLessonId] = useState<number | undefined>(undefined);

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

      const lessonIdParam =
        params?.lessonId !== undefined
          ? params.lessonId ?? undefined
          : currentLessonId !== undefined
          ? currentLessonId
          : undefined;

      const searchParams: SearchQuestionsParams = {
        keyword: params?.keyword ?? keyword ?? '',
        page: params?.page ?? page ?? 0,
        size: params?.size ?? size ?? 10,
        gradeId: gradeIdParam,
        questionType: params?.questionType,
        levelId: params?.levelId,
        lessonId: lessonIdParam,
        topicId: params?.topicId, // Filter theo topic nếu có
        status: params?.status, // Filter theo status nếu có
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
        setCurrentLessonId(lessonIdParam);
        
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
    [keyword, page, size, currentGradeId, currentLessonId],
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
        await fetchQuestions({ keyword, page, size, lessonId: currentLessonId ?? null });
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
  }, [keyword, page, size, fetchQuestions, currentLessonId]);

  const deleteQuestion = useCallback(
    async (id: number): Promise<ApiResponse<void>> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await questionService.deleteQuestion(id);
      if (response.data?.success) {
        await fetchQuestions({
          keyword,
          page,
          size,
          gradeId: currentGradeId,
          lessonId: currentLessonId ?? null,
        });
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
    [keyword, page, size, fetchQuestions, currentGradeId, currentLessonId],
  );

  const restoreQuestion = useCallback(
    async (id: number): Promise<ApiResponse<void>> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await questionService.restoreQuestion(id);
      if (response.data?.success) {
        await fetchQuestions({
          keyword,
          page,
          size,
          gradeId: currentGradeId,
          lessonId: currentLessonId ?? null,
        });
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
    [keyword, page, size, fetchQuestions, currentGradeId, currentLessonId],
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

  const approveQuestion = useCallback(
    async (id: number): Promise<ApiResponse<void>> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await questionService.approveQuestion(id);
      if (response.data?.success) {
        // Không tự động refresh - để component tự quyết định khi nào refresh
        return {
          success: true,
          data: undefined,
          message: response.data.message,
        };
      }
      return {
        success: false,
        data: undefined,
        message: response.data?.message || 'Không thể duyệt câu hỏi',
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
    [],
  );

  const rejectQuestion = useCallback(
    async (id: number): Promise<ApiResponse<void>> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await questionService.rejectQuestion(id);
      if (response.data?.success) {
        // Không tự động refresh - để component tự quyết định khi nào refresh
        return {
          success: true,
          data: undefined,
          message: response.data.message,
        };
      }
      return {
        success: false,
        data: undefined,
        message: response.data?.message || 'Không thể từ chối câu hỏi',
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
    [],
  );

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
    approveQuestion,
    rejectQuestion,
    changePage,
    changeSize,
    search,
    clearError,
  };
};

