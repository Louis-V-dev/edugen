import { API_BASE_URL } from '../constants/apiConstants';
import {
  GRADES,
  RESTORE,
  ERROR_LOAD_GRADE,
  ERROR_CREATE_GRADE,
  ERROR_UPDATE_GRADE,
  ERROR_DELETE_GRADE,
  ERROR_RESTORE_GRADE,
} from '../constants/gradeConstant';
import type { GradeResponse, GradeRequest } from '../types/grade';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${GRADES}`;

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
    
    throw new Error(response.data?.message || ERROR_LOAD_GRADE);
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
    
    throw new Error(response.data?.message || ERROR_CREATE_GRADE);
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
    
    throw new Error(response.data?.message || ERROR_UPDATE_GRADE);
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
      throw new Error(response.data?.message || ERROR_DELETE_GRADE);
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
    
    throw new Error(response.data?.message || ERROR_RESTORE_GRADE);
  },
};

