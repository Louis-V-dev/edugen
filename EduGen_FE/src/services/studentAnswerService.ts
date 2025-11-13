import { API_BASE_URL } from '../constants/apiConstants';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/student-answers`;

export interface StudentAnswerRequest {
  questionId: number | null;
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
  questionId: number | null;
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
  saveAnswer: async (data: StudentAnswerRequest) => {
    const response = await apiClient.post<ApiResponse<StudentAnswerResponse>>(API_BASE, data);
    return response;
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
  getAnswersByExam: async (examId: number) => {
    const response = await apiClient.get<ApiResponse<StudentAnswerResponse[]>>(
      `${API_BASE}/exam/${examId}`
    );
    return response;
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
};

