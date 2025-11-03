import { API_BASE_URL } from '../constants/apiConstants';
import { LEVELS, RESTORE } from '../constants/levelConstant';
import type { LevelResponse, ApiResponse } from '../types';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${LEVELS}`;


export interface LevelRequest {
  name: string;
}

export const levelService = {

  getLevels: async (): Promise<LevelResponse[]> => {
    const response = await apiClient.get<ApiResponse<LevelResponse[]>>(API_BASE);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || 'Không thể tải danh sách mức độ');
    }

    return Array.isArray(apiResponse.data) ? apiResponse.data : [];
  },


  getLevel: async (id: number): Promise<LevelResponse> => {
    const response = await apiClient.get<ApiResponse<LevelResponse>>(`${API_BASE}/${id}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể tải thông tin mức độ');
    }

    return apiResponse.data;
  },


  createLevel: async (data: LevelRequest): Promise<LevelResponse> => {
    const response = await apiClient.post<ApiResponse<LevelResponse>>(API_BASE, data);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể tạo mức độ');
    }

    return apiResponse.data;
  },


  updateLevel: async (id: number, data: LevelRequest): Promise<LevelResponse> => {
    const response = await apiClient.put<ApiResponse<LevelResponse>>(`${API_BASE}/${id}`, data);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể cập nhật mức độ');
    }

    return apiResponse.data;
  },

 
  deleteLevel: async (id: number): Promise<void> => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || 'Không thể xóa mức độ');
    }
  },


  restoreLevel: async (id: number): Promise<LevelResponse> => {
    const response = await apiClient.put<ApiResponse<LevelResponse>>(`${API_BASE}/${id}/${RESTORE}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể khôi phục mức độ');
    }

    return apiResponse.data;
  },
};

