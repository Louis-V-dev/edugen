import { API_BASE_URL } from '../constants/apiConstants';
import { QUESTION_TYPES } from '../constants/questionTypeConstant';
import type { QuestionTypeResponse } from '../types/question-type';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${QUESTION_TYPES}`;

export interface QuestionTypeRequest {
  name: string;
  displayName: string;
  description?: string;
  displayOrder?: number;
}

export const questionTypeService = {
  /**
   * Get all question types
   * GET /api/question-types
   * Backend returns List<QuestionTypeResponse> (not wrapped in ApiResponse)
   */
  getQuestionTypes: async (): Promise<QuestionTypeResponse[]> => {
    const response = await apiClient.get<QuestionTypeResponse[]>(API_BASE);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (Array.isArray(response.data)) {
      return response.data;
    }
    
    return [];
  },

  /**
   * Get question type by ID
   * GET /api/question-types/{id}
   * Backend returns QuestionTypeResponse (not wrapped in ApiResponse)
   */
  getQuestionType: async (id: number): Promise<QuestionTypeResponse> => {
    const response = await apiClient.get<QuestionTypeResponse>(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.data;
  },

  /**
   * Create question type
   * POST /api/question-types
   * Backend returns QuestionTypeResponse (not wrapped in ApiResponse)
   */
  createQuestionType: async (data: QuestionTypeRequest): Promise<QuestionTypeResponse> => {
    const response = await apiClient.post<QuestionTypeResponse>(API_BASE, data);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.data;
  },

  /**
   * Update question type
   * PUT /api/question-types/{id}
   * Backend returns QuestionTypeResponse (not wrapped in ApiResponse)
   */
  updateQuestionType: async (id: number, data: QuestionTypeRequest): Promise<QuestionTypeResponse> => {
    const response = await apiClient.put<QuestionTypeResponse>(`${API_BASE}/${id}`, data);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.data;
  },

  /**
   * Delete question type
   * DELETE /api/question-types/{id}
   * Backend returns ResponseEntity<Void> (204 No Content)
   */
  deleteQuestionType: async (id: number): Promise<void> => {
    const response = await apiClient.delete(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  },

  /**
   * Restore question type
   * PUT /api/question-types/{id}/restore
   * Backend returns QuestionTypeResponse (not wrapped in ApiResponse)
   */
  restoreQuestionType: async (id: number): Promise<QuestionTypeResponse> => {
    const response = await apiClient.put<QuestionTypeResponse>(`${API_BASE}/${id}/restore`);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.data;
  },
};
