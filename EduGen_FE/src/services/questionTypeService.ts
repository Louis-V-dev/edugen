import { API_BASE_URL } from '../constants/apiConstants';
import { QUESTION_TYPES, DETAILS } from '../constants/questionTypeConstant';
import type { QuestionTypeDetail } from '../types/question-type';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${QUESTION_TYPES}`;

export const questionTypeService = {
  /**
   * Get all question types (list of enum names)
   * GET /api/question-types
   * Backend returns ApiResponse<List<String>>
   */
  getQuestionTypes: async (): Promise<string[]> => {
    const response = await apiClient.get<ApiResponse<string[]>>(API_BASE);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return Array.isArray(response.data.data) ? response.data.data : [];
    }
    
    return [];
  },

  /**
   * Get question type details (with displayName and description)
   * GET /api/question-types/details
   * Backend returns ApiResponse<List<QuestionTypeDetail>>
   */
  getQuestionTypeDetails: async (): Promise<QuestionTypeDetail[]> => {
    const response = await apiClient.get<ApiResponse<QuestionTypeDetail[]>>(`${API_BASE}/${DETAILS}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return Array.isArray(response.data.data) ? response.data.data : [];
    }
    
    return [];
  },

  /**
   * Get question type by name
   * GET /api/question-types/{name}
   * Backend returns ApiResponse<QuestionTypeDetail>
   */
  getQuestionTypeByName: async (name: string): Promise<QuestionTypeDetail | null> => {
    const response = await apiClient.get<ApiResponse<QuestionTypeDetail>>(`${API_BASE}/${name}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    return null;
  },
};

