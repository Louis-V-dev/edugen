import { API_BASE_URL } from '../constants/apiConstants';
import { GRADES, RESTORE } from '../constants/gradeConstant';
import type { GradeResponse } from '../types/grade';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${GRADES}`;

export interface GradeRequest {
  gradeName: string;
  gradeLevel: number;
  curriculumType: string;
  description: string;
  status: string;
}

export const gradeService = {
  /**
   * Get all grades
   * GET /api/grades
   * Backend returns ApiResponse<GradeResponse[]>
   */
  getGrades: async (): Promise<GradeResponse[]> => {
    const response = await apiClient.get<ApiResponse<GradeResponse[]>>(API_BASE);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return Array.isArray(response.data.data) ? response.data.data : [];
    }
    
    return [];
  },

  /**
   * Get grade by ID
   * GET /api/grades/{id}
   * Backend returns ApiResponse<GradeResponse>
   */
  getGrade: async (id: number): Promise<GradeResponse> => {
    const response = await apiClient.get<ApiResponse<GradeResponse>>(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data?.message || 'Không thể tải khối lớp');
  },

  /**
   * Create grade
   * POST /api/grades
   * Backend returns ApiResponse<GradeResponse>
   */
  createGrade: async (data: GradeRequest): Promise<GradeResponse> => {
    const response = await apiClient.post<ApiResponse<GradeResponse>>(API_BASE, data);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data?.message || 'Không thể tạo khối lớp');
  },

  /**
   * Update grade
   * PUT /api/grades/{id}
   * Backend returns ApiResponse<GradeResponse>
   */
  updateGrade: async (id: number, data: GradeRequest): Promise<GradeResponse> => {
    const response = await apiClient.put<ApiResponse<GradeResponse>>(`${API_BASE}/${id}`, data);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data?.message || 'Không thể cập nhật khối lớp');
  },

  /**
   * Delete grade
   * DELETE /api/grades/{id}
   * Backend returns ApiResponse<void>
   */
  deleteGrade: async (id: number): Promise<void> => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Không thể xóa khối lớp');
    }
  },

  /**
   * Restore grade (if backend supports it)
   * PUT /api/grades/{id}/restore
   * Backend returns ApiResponse<GradeResponse>
   */
  restoreGrade: async (id: number): Promise<GradeResponse> => {
    const response = await apiClient.put<ApiResponse<GradeResponse>>(`${API_BASE}/${id}/${RESTORE}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data?.message || 'Không thể khôi phục khối lớp');
  },
};

