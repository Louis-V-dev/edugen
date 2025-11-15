import type { Grade, Lesson, LevelResponse, GradeResponse } from '../types';
import { gradeService } from './gradeService';
import { GRADES as GRADE_RESOURCE } from '../constants/gradeConstant';
import { LESSONS as LESSON_RESOURCE } from '../constants/lessonConstant';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

export const metadataService = {
  /**
   * Get all grades
   * Backend returns ApiResponse<List<GradeResponse>>
   */
  getGrades: async (): Promise<Grade[]> => {
    try {
      const response = await apiClient.get<ApiResponse<GradeResponse[]>>(`/${GRADE_RESOURCE}`);
      
      if (response.status >= 400) {
        throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      if (response.data?.success && response.data.data) {
        // Map GradeResponse[] to Grade[] format
        const gradeResponses = Array.isArray(response.data.data) ? response.data.data : [];
        const mappedGrades = gradeResponses
          .filter(grade => grade.status?.toLowerCase() !== 'deleted')
          .map(grade => ({
            id: grade.gradeId,
            name: grade.gradeName,
            displayOrder: grade.gradeLevel,
          }))
          .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)); // Sort by displayOrder

        if (mappedGrades.length > 0) {
          return mappedGrades;
        }
      }
    } catch (error) {
      // Fall through to fallback implementation
      if (import.meta.env.DEV) {
        console.warn('metadataService.getGrades primary request failed, falling back to gradeService.getGrades()', error);
      }
    }

    // Fallback: use gradeService which is already used in grade management flows
    const fallbackGrades = await gradeService.getGrades();
    return (Array.isArray(fallbackGrades) ? fallbackGrades : [])
      .filter(grade => grade.status?.toLowerCase() !== 'deleted')
      .map(grade => ({
        id: grade.gradeId,
        name: grade.gradeName,
        displayOrder: grade.gradeLevel,
      }))
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  },

  /**
   * Get all lessons
   * Backend returns ApiResponse<List<LessonResponse>>
   * LessonResponse matches Lesson type structure
   * @param gradeId Optional grade ID to filter lessons by grade
   */
  getLessons: async (gradeId?: number): Promise<Lesson[]> => {
    const params = new URLSearchParams();
    if (gradeId) params.append('gradeId', gradeId.toString());

    const url = params.toString() ? `/${LESSON_RESOURCE}?${params.toString()}` : `/${LESSON_RESOURCE}`;
    const response = await apiClient.get<ApiResponse<Lesson[]>>(url);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return Array.isArray(response.data.data) ? response.data.data : [];
    }
    
    return [];
  },

  /**
   * Get question levels
   * GET /api/questions/levels
   * Backend returns ApiResponse<List<LevelResponse>>
   */
  getQuestionLevels: async (): Promise<LevelResponse[]> => {
    const response = await apiClient.get<ApiResponse<LevelResponse[]>>('/questions/levels');
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return Array.isArray(response.data.data) ? response.data.data : [];
    }
    
    return [];
  },

};

