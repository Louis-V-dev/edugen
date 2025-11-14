import { API_BASE_URL } from '../constants/apiConstants';
import { QUESTIONS, SEARCH, LEVELS, RESTORE } from '../constants/questionConstant';
import type { Question, LevelResponse } from '../types';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${QUESTIONS}`;

// Backend returns PageResponse with structure: { data: T[], page, size, totalElements, totalPages, last }
export interface PageResponse<T> {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface SearchQuestionsParams {
  keyword?: string;
  page?: number;
  size?: number;
  gradeId?: number;
  topicId?: number;
  lessonId?: number;
  levelId?: number;
  questionType?: string;
  status?: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED'; // Filter theo status
  skillId?: number; // Filter by skill
  passageId?: number; // Filter by passage
}

export interface CreateQuestionPayload {
  questionType: string;
  questionText: string;
  explanationText?: string;
  imgUrl?: string;
  levelId: number;
  gradeId?: number;
  lessonId?: number;
  skillId?: number;
  passageId?: number;
  creationOptionRequests?: Array<{
    optionText: string;
    explanationOption?: string;
    isCorrect: boolean;
  }>;
}

export interface UpdateQuestionPayload {
  questionType: string;
  questionText: string;
  explanationText?: string;
  imgUrl?: string;
  levelId: number;
  gradeId?: number;
  lessonId?: number;
  skillId?: number;
  passageId?: number;
  updationOptionRequests?: Array<{
    optionText: string;
    explanationOption?: string;
    isCorrect: boolean;
    isDeleted?: boolean;
    isActive?: boolean;
  }>;
}

export const questionService = {
  /**
   * Search questions with pagination
   * GET /api/questions/search?keyword=...&page=0&size=10
   * Backend returns ApiResponse<PageResponse<QuestionResponse>>
   */
  searchQuestions: async (params?: SearchQuestionsParams) => {
    const queryParams = new URLSearchParams();
    if (params?.keyword) queryParams.append('keyword', params.keyword);
    if (params?.page !== undefined) queryParams.append('page', String(params.page));
    if (params?.size !== undefined) queryParams.append('size', String(params.size));
    if (params?.gradeId !== undefined) queryParams.append('gradeId', String(params.gradeId));
    if (params?.topicId !== undefined) queryParams.append('topicId', String(params.topicId));
    if (params?.lessonId !== undefined) queryParams.append('lessonId', String(params.lessonId));
    if (params?.levelId !== undefined) queryParams.append('levelId', String(params.levelId));
    if (params?.questionType) queryParams.append('questionType', params.questionType);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.skillId !== undefined) queryParams.append('skillId', String(params.skillId));
    if (params?.passageId !== undefined) queryParams.append('passageId', String(params.passageId));

    const queryString = queryParams.toString();
    const url = queryString ? `${API_BASE}/${SEARCH}?${queryString}` : `${API_BASE}/${SEARCH}`;
    
    const response = await apiClient.get<ApiResponse<PageResponse<Question>>>(url);
    return response;
  },

  /**
   * Get question by ID
   * GET /api/questions/{id}
   */
  getQuestion: async (id: number) => {
    console.log(`🔍 Fetching question with id: ${id}`);
    const response = await apiClient.get<ApiResponse<Question>>(`${API_BASE}/${id}`);
    console.log('📦 getQuestion response:', response);
    console.log('📦 response.data:', response.data);
    console.log('📦 response.data.data:', response.data?.data);
    console.log('📦 response.data.data.skillId:', response.data?.data?.skillId);
    console.log('📦 response.data.data.skillName:', response.data?.data?.skillName);
    return response;
  },

  /**
   * Create a new question
   * POST /api/questions
   */
  createQuestion: async (data: CreateQuestionPayload) => {
    try {
      console.log('Sending createQuestion request:', JSON.stringify(data, null, 2));
      const response = await apiClient.post<ApiResponse<void>>(API_BASE, data);
      console.log('createQuestion response:', response);
      console.log('Response status:', response.status);
      console.log('Response data:', response.data);
      
      // Check if response is successful (status 2xx and success flag)
      if (response.status >= 200 && response.status < 300) {
        // Check if response.data.success is false (API returned error)
        if (response.data && !response.data.success) {
          const errorMessage = response.data.message || 'Không thể tạo câu hỏi';
          console.error('API returned error:', errorMessage);
          const error = new Error(errorMessage) as any;
          error.response = {
            status: response.status,
            data: response.data,
          };
          throw error;
        }
        return response;
      } else {
        // Non-2xx status code
        const errorMessage = response.data?.message || `HTTP ${response.status}: ${response.statusText}`;
        console.error('Non-2xx response:', response.status, errorMessage);
        const error = new Error(errorMessage) as any;
        error.response = {
          status: response.status,
          data: response.data,
        };
        throw error;
      }
    } catch (error: any) {
      console.error('createQuestion error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      throw error;
    }
  },

  /**
   * Update question
   * PUT /api/questions/{id}
   */
  updateQuestion: async (id: number, data: UpdateQuestionPayload) => {
    const response = await apiClient.put<ApiResponse<void>>(`${API_BASE}/${id}`, data);
    return response;
  },

  /**
   * Delete question (soft delete)
   * DELETE /api/questions/{id}
   */
  deleteQuestion: async (id: number) => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);
    return response;
  },

  /**
   * Restore question
   * PUT /api/questions/{id}/restore
   */
  restoreQuestion: async (id: number) => {
    const response = await apiClient.put<ApiResponse<void>>(`${API_BASE}/${id}/${RESTORE}`);
    return response;
  },

  /**
   * Get question levels
   * GET /api/questions/levels
   */
  getQuestionLevels: async () => {
    const response = await apiClient.get<ApiResponse<LevelResponse[]>>(`${API_BASE}/${LEVELS}`);
    return response;
  },

  /**
   * Approve question (PENDING_APPROVAL -> APPROVED)
   * PUT /api/questions/{id}/approve
   */
  approveQuestion: async (id: number): Promise<ApiResponse<void>> => {
    const response = await apiClient.put<ApiResponse<void>>(`${API_BASE}/${id}/approve`, {});
    return response;
  },

  /**
   * Reject question (PENDING_APPROVAL -> REJECTED)
   * PUT /api/questions/{id}/reject
   */
  rejectQuestion: async (id: number): Promise<ApiResponse<void>> => {
    const response = await apiClient.put<ApiResponse<void>>(`${API_BASE}/${id}/reject`, {});
    return response;
  },
};

