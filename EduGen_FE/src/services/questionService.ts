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
}

export interface CreateQuestionPayload {
  questionType: string;
  questionText: string;
  explanationText?: string;
  imgUrl?: string;
  levelId: number;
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

    const queryString = queryParams.toString();
    const url = queryString ? `${API_BASE}/${SEARCH}?${queryString}` : `${API_BASE}/${SEARCH}`;
    
    const response = await apiClient.get<ApiResponse<PageResponse<Question>>>(url);
    return response;
  },

  /**
   * Get question by ID
   * GET /api/questions/{id}
   */
  getQuestion: async (id: string) => {
    const response = await apiClient.get<ApiResponse<Question>>(`${API_BASE}/${id}`);
    return response;
  },

  /**
   * Create a new question
   * POST /api/questions
   */
  createQuestion: async (data: CreateQuestionPayload) => {
    const response = await apiClient.post<ApiResponse<void>>(API_BASE, data);
    return response;
  },

  /**
   * Update question
   * PUT /api/questions/{id}
   */
  updateQuestion: async (id: string, data: UpdateQuestionPayload) => {
    const response = await apiClient.put<ApiResponse<void>>(`${API_BASE}/${id}`, data);
    return response;
  },

  /**
   * Delete question (soft delete)
   * DELETE /api/questions/{id}
   */
  deleteQuestion: async (id: string) => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);
    return response;
  },

  /**
   * Restore question
   * PUT /api/questions/{id}/restore
   */
  restoreQuestion: async (id: string) => {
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
};

