import { API_BASE_URL } from '../constants/apiConstants';
import { QUESTION_TYPES, RESTORE } from '../constants/questionTypeConstant';
import type { QuestionTypeResponse } from '../types/question-type';
import type { QuestionTypeDetail } from '../types/question-type';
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
   * Backend returns ApiResponse<QuestionTypeResponse[]>
   */
  getQuestionTypes: async (): Promise<QuestionTypeResponse[]> => {
    const response = await apiClient.get<ApiResponse<QuestionTypeResponse[]>>(API_BASE);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return Array.isArray(response.data.data) ? response.data.data : [];
    }
    
    return [];
  },

  /**
   * Get question type by ID
   * GET /api/question-types/{id}
   * Backend returns ApiResponse<QuestionTypeResponse>
   */
  getQuestionType: async (id: number): Promise<QuestionTypeResponse> => {
    const response = await apiClient.get<ApiResponse<QuestionTypeResponse>>(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data?.message || 'Không thể tải loại câu hỏi');
  },

  /**
   * Create question type
   * POST /api/question-types
   * Backend returns ApiResponse<QuestionTypeResponse>
   */
  createQuestionType: async (data: QuestionTypeRequest): Promise<QuestionTypeResponse> => {
    const response = await apiClient.post<ApiResponse<QuestionTypeResponse>>(API_BASE, data);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data?.message || 'Không thể tạo loại câu hỏi');
  },

  /**
   * Update question type
   * PUT /api/question-types/{id}
   * Backend returns ApiResponse<QuestionTypeResponse>
   */
  updateQuestionType: async (id: number, data: QuestionTypeRequest): Promise<QuestionTypeResponse> => {
    const response = await apiClient.put<ApiResponse<QuestionTypeResponse>>(`${API_BASE}/${id}`, data);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data?.message || 'Không thể cập nhật loại câu hỏi');
  },

  /**
   * Delete question type
   * DELETE /api/question-types/{id}
   * Backend returns ApiResponse<void>
   */
  deleteQuestionType: async (id: number): Promise<void> => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Không thể xóa loại câu hỏi');
    }
  },

  /**
   * Restore question type
   * PUT /api/question-types/{id}/restore
   * Backend returns ApiResponse<QuestionTypeResponse>
   */
  restoreQuestionType: async (id: number): Promise<QuestionTypeResponse> => {
    const response = await apiClient.put<ApiResponse<QuestionTypeResponse>>(`${API_BASE}/${id}/${RESTORE}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data?.message || 'Không thể khôi phục loại câu hỏi');
  },

  /**
   * Get question type details
   * GET /api/question-types/details
   * Backend returns ApiResponse<QuestionTypeDetail[]>
   */
  getQuestionTypeDetails: async (): Promise<QuestionTypeDetail[]> => {
    const response = await apiClient.get<ApiResponse<QuestionTypeDetail[]>>(`${API_BASE}/details`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return Array.isArray(response.data.data) ? response.data.data : [];
    }
    
    return [];
  },
};
