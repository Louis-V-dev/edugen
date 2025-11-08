import { API_BASE_URL } from '../constants/apiConstants';
import { CURRICULUM, RESTORE } from '../constants/curriculumConstant';
import type { CurriculumRequest, CurriculumResponse } from '../types/curriculum';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${CURRICULUM}`;

export const curriculumService = {
  /**
   * Get all curriculums
   * GET /api/curriculum
   * Backend returns ApiResponse<CurriculumResponse[]>
   */
  getCurriculums: async (): Promise<CurriculumResponse[]> => {
    const url = API_BASE;
    
    const response = await apiClient.get<ApiResponse<CurriculumResponse[]>>(url);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return Array.isArray(response.data.data) ? response.data.data : [];
    }
    
    return [];
  },

  /**
   * Get curriculums by gradeId
   * GET /api/curriculum/by-grade/{gradeId}
   * Backend returns ApiResponse<CurriculumResponse[]>
   */
  getCurriculumsByGradeId: async (gradeId: number): Promise<CurriculumResponse[]> => {
    const response = await apiClient.get<ApiResponse<CurriculumResponse[]>>(`${API_BASE}/by-grade/${gradeId}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return Array.isArray(response.data.data) ? response.data.data : [];
    }
    
    return [];
  },

  /**
   * Get curriculum by ID
   * GET /api/curriculum/{id}
   * Backend returns ApiResponse<CurriculumResponse>
   */
  getCurriculum: async (id: number): Promise<CurriculumResponse> => {
    const response = await apiClient.get<ApiResponse<CurriculumResponse>>(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data?.message || 'Không thể tải giáo trình');
  },

  /**
   * Create curriculum
   * POST /api/curriculum
   * Backend returns ApiResponse<CurriculumResponse>
   */
  createCurriculum: async (data: CurriculumRequest): Promise<CurriculumResponse> => {
    const response = await apiClient.post<ApiResponse<CurriculumResponse>>(API_BASE, data);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data?.message || 'Không thể tạo giáo trình');
  },

  /**
   * Update curriculum
   * PUT /api/curriculum/{id}
   * Backend returns ApiResponse<CurriculumResponse>
   */
  updateCurriculum: async (id: number, data: CurriculumRequest): Promise<CurriculumResponse> => {
    const response = await apiClient.put<ApiResponse<CurriculumResponse>>(`${API_BASE}/${id}`, data);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data?.message || 'Không thể cập nhật giáo trình');
  },

  /**
   * Delete curriculum (soft delete)
   * DELETE /api/curriculum/{id}
   * Backend returns ApiResponse<void>
   */
  deleteCurriculum: async (id: number): Promise<void> => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Không thể xóa giáo trình');
    }
  },

  /**
   * Restore curriculum
   * PUT /api/curriculum/{id}/restore
   * Backend returns ApiResponse<CurriculumResponse>
   */
  restoreCurriculum: async (id: number): Promise<CurriculumResponse> => {
    const response = await apiClient.put<ApiResponse<CurriculumResponse>>(`${API_BASE}/${id}/${RESTORE}`);
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data?.message || 'Không thể khôi phục giáo trình');
  },
};


