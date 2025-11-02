import { API_BASE_URL } from '../constants/apiConstants';
import type { Grade, Lesson, LevelResponse } from '../types';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const GRADES_BASE = `${API_BASE_URL}/grades`;
const LESSONS_BASE = `${API_BASE_URL}/lessons`;
const QUESTIONS_BASE = `${API_BASE_URL}/questions`;

export const metadataService = {
  /**
   * Get all grades
   * Backend returns List<GradeResponse> directly, not wrapped in ApiResponse
   */
  getGrades: async (): Promise<Grade[]> => {
    const response = await apiClient.get<Grade[]>(GRADES_BASE);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return Array.isArray(response.data) ? response.data : [];
  },

  /**
   * Get all lessons
   * Backend returns List<LessonResponse> directly, not wrapped in ApiResponse
   */
  getLessons: async (): Promise<Lesson[]> => {
    const response = await apiClient.get<Lesson[]>(LESSONS_BASE);
    
    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return Array.isArray(response.data) ? response.data : [];
  },

  /**
   * Get question levels
   * GET /api/questions/levels
   * Backend returns ApiResponse<List<LevelResponse>>
   */
  getQuestionLevels: async (): Promise<LevelResponse[]> => {
    const response = await apiClient.get<ApiResponse<LevelResponse[]>>(`${QUESTIONS_BASE}/levels`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return Array.isArray(response.data.data) ? response.data.data : [];
    }
    
    return [];
  },

};

