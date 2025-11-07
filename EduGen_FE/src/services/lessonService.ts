import { API_BASE_URL } from '../constants/apiConstants';
import { LESSONS, RESTORE } from '../constants/lessonConstant';
import type { Lesson } from '../types';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${LESSONS}`;

export interface LessonRequest {
  gradeId: number;
  curriculumSemesterId: number;
  lessonName: string;
  lessonOrder?: number | null;
  periodsAllocated?: number | null;
  description?: string | null;
}

export interface GetLessonsParams {
  gradeId?: number;
}

export const lessonService = {
  getLessons: async (params?: GetLessonsParams): Promise<Lesson[]> => {
    const queryParams = new URLSearchParams();
    if (params?.gradeId) queryParams.append('gradeId', String(params.gradeId));

    const queryString = queryParams.toString();
    const url = queryString ? `${API_BASE}?${queryString}` : API_BASE;
    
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
   * Get lesson by ID
   * GET /api/lessons/{id}
   * Backend returns ApiResponse<LessonResponse>
   */
  getLesson: async (id: number): Promise<Lesson> => {
    const response = await apiClient.get<ApiResponse<Lesson>>(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data?.message || 'Không thể tải bài học');
  },


  createLesson: async (data: LessonRequest): Promise<void> => {
    const response = await apiClient.post<ApiResponse<void>>(API_BASE, data);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Không thể tạo bài học');
    }
  },

 
  updateLesson: async (id: number, data: LessonRequest): Promise<void> => {
    const response = await apiClient.put<ApiResponse<void>>(`${API_BASE}/${id}`, data);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Không thể cập nhật bài học');
    }
  },

  /**
   * Delete lesson (soft delete)
   * DELETE /api/lessons/{id}
   * Backend returns ApiResponse<Void>
   */
  deleteLesson: async (id: number): Promise<void> => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Không thể xóa bài học');
    }
  },


  restoreLesson: async (id: number): Promise<void> => {
    const response = await apiClient.put<ApiResponse<void>>(`${API_BASE}/${id}/${RESTORE}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Không thể khôi phục bài học');
    }
  },
};

