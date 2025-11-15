import { API_BASE_URL } from '../constants/apiConstants';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/student-answers`;

export interface StudentAnswerRequest {
  questionId?: number | null; // ID của Question từ question bank (optional)
  examQuestionId?: number | null; // ID của ExamQuestion từ exam_question table (optional)
  examId?: number;
  attemptId?: number;
  sessionId: string;
  selectedOptionIds?: number[];
  answerText?: string;
  isDraft?: boolean;
}

export interface StudentAnswerResponse {
  id: number;
  studentId: number;
  questionId?: number | null;
  examQuestionId?: number | null; // ID của ExamQuestion
  questionText?: string;
  examId?: number;
  examName?: string;
  attemptId?: number;
  sessionId: string;
  selectedOptionIds: number[];
  answerText?: string;
  isDraft: boolean;
  answeredAt?: string;
  isCorrect?: boolean;
  pointsEarned?: number;
  createdAt?: string;
  updatedAt?: string;
}

export const studentAnswerService = {
  /**
   * Lưu hoặc cập nhật câu trả lời của học sinh
   * POST /api/student-answers
   */
  saveAnswer: async (data: StudentAnswerRequest): Promise<StudentAnswerResponse> => {
    try {
      if (import.meta.env.DEV) {
        console.log('📡 API Call - saveAnswer:', {
          examQuestionId: data.examQuestionId,
          questionId: data.questionId,
          examId: data.examId,
          attemptId: data.attemptId,
          sessionId: data.sessionId,
          hasOptions: !!data.selectedOptionIds && data.selectedOptionIds.length > 0,
          hasText: !!data.answerText,
        });
      }

      const response = await apiClient.post<ApiResponse<StudentAnswerResponse>>(API_BASE, data);
      
      if (response.status >= 400) {
        const errorMsg = response.data?.message || response.statusText || `HTTP ${response.status}`;
        console.error('❌ API Error Response:', {
          status: response.status,
          message: errorMsg,
          data: response.data,
        });
        throw new Error(errorMsg);
      }
      
      if (!response.data?.success || !response.data.data) {
        const errorMsg = response.data?.message || 'Không thể lưu câu trả lời';
        console.error('❌ API Response Error:', {
          success: response.data?.success,
          message: errorMsg,
          data: response.data,
        });
        throw new Error(errorMsg);
      }
      
      if (import.meta.env.DEV) {
        console.log('✅ Successfully saved answer:', {
          answerId: response.data.data.id,
          examQuestionId: data.examQuestionId,
          questionId: data.questionId,
          attemptId: data.attemptId,
        });
      }
      
      return response.data.data;
    } catch (error: any) {
      console.error('❌ Failed to save answer:', {
        error: error.message,
        stack: error.stack,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    }
  },

  /**
   * Lấy câu trả lời của học sinh cho một câu hỏi trong một session
   * GET /api/student-answers/question/{questionId}/session/{sessionId}
   */
  getAnswer: async (questionId: number, sessionId: string) => {
    const response = await apiClient.get<ApiResponse<StudentAnswerResponse>>(
      `${API_BASE}/question/${questionId}/session/${sessionId}`
    );
    return response;
  },

  /**
   * Lấy tất cả câu trả lời của học sinh trong một session
   * GET /api/student-answers/session/{sessionId}
   */
  getAnswersBySession: async (sessionId: string) => {
    const response = await apiClient.get<ApiResponse<StudentAnswerResponse[]>>(
      `${API_BASE}/session/${sessionId}`
    );
    return response;
  },

  /**
   * Lấy tất cả câu trả lời của học sinh cho một đề thi
   * GET /api/student-answers/exam/{examId}
   */
  getAnswersByExam: async (examId: number): Promise<StudentAnswerResponse[]> => {
    try {
      const response = await apiClient.get<ApiResponse<StudentAnswerResponse[]>>(
        `${API_BASE}/exam/${examId}`
      );
      
      if (response.status >= 400) {
        throw new Error(response.data?.message || response.statusText || `HTTP ${response.status}`);
      }
      
      if (response.data?.success && response.data.data) {
        return Array.isArray(response.data.data) ? response.data.data : [];
      }
      
      return [];
    } catch (error: any) {
      console.error('Failed to get answers by exam:', error);
      return [];
    }
  },

  /**
   * Lấy tất cả câu trả lời của học sinh cho một attempt
   * GET /api/student-answers/attempt/{attemptId}
   */
  getAnswersByAttempt: async (attemptId: number): Promise<StudentAnswerResponse[]> => {
    try {
      const response = await apiClient.get<ApiResponse<StudentAnswerResponse[]>>(
        `${API_BASE}/attempt/${attemptId}`
      );
      
      if (response.status >= 400) {
        throw new Error(response.data?.message || response.statusText || `HTTP ${response.status}`);
      }
      
      if (response.data?.success && response.data.data) {
        return Array.isArray(response.data.data) ? response.data.data : [];
      }
      
      return [];
    } catch (error: any) {
      console.error('Failed to get answers by attempt:', error);
      return [];
    }
  },

  /**
   * Lấy tất cả câu trả lời của học sinh (có thể filter)
   * GET /api/student-answers?examId={examId}&sessionId={sessionId}
   */
  getAnswers: async (examId?: number, sessionId?: string) => {
    const queryParams = new URLSearchParams();
    if (examId !== undefined) queryParams.append('examId', String(examId));
    if (sessionId) queryParams.append('sessionId', sessionId);

    const queryString = queryParams.toString();
    const url = queryString ? `${API_BASE}?${queryString}` : API_BASE;
    
    const response = await apiClient.get<ApiResponse<StudentAnswerResponse[]>>(url);
    return response;
  },

  /**
   * Xóa câu trả lời
   * DELETE /api/student-answers/{id}
   */
  deleteAnswer: async (id: number) => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);
    return response;
  },

  /**
   * Xóa tất cả câu trả lời trong một session
   * DELETE /api/student-answers/session/{sessionId}
   */
  deleteAnswersBySession: async (sessionId: string) => {
    const response = await apiClient.delete<ApiResponse<void>>(
      `${API_BASE}/session/${sessionId}`
    );
    return response;
  },

  /**
   * Cập nhật điểm cho câu trả lời
   * PUT /api/student-answers/{id}/points
   */
  updateAnswerPoints: async (answerId: number, pointsEarned: number): Promise<StudentAnswerResponse> => {
    try {
      const response = await apiClient.put<ApiResponse<StudentAnswerResponse>>(
        `${API_BASE}/${answerId}/points`,
        { pointsEarned }
      );
      
      if (response.status >= 400) {
        throw new Error(response.data?.message || response.statusText || `HTTP ${response.status}`);
      }
      
      if (!response.data?.success || !response.data.data) {
        throw new Error(response.data?.message || 'Không thể cập nhật điểm');
      }
      
      return response.data.data;
    } catch (error: any) {
      console.error('Failed to update answer points:', error);
      throw error;
    }
  },
};

