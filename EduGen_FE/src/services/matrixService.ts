import { API_BASE_URL } from '../constants/apiConstants';
import { MATRICES, RESTORE } from '../constants/matrixConstant';
import type { MatrixResponse, MatrixRequest, ApiResponse } from '../types';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${MATRICES}`;

export const matrixService = {

  getMatrices: async (): Promise<MatrixResponse[]> => {
    const response = await apiClient.get<ApiResponse<MatrixResponse[]>>(API_BASE);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || 'Không thể tải danh sách ma trận');
    }

    return Array.isArray(apiResponse.data) ? apiResponse.data : [];
  },

  getMatrix: async (id: number): Promise<MatrixResponse> => {
    const response = await apiClient.get<ApiResponse<MatrixResponse>>(`${API_BASE}/${id}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể tải thông tin ma trận');
    }

    return apiResponse.data;
  },

  createMatrix: async (data: MatrixRequest): Promise<MatrixResponse> => {
    const response = await apiClient.post<ApiResponse<MatrixResponse>>(API_BASE, data);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // Handle ApiResponse wrapper
    const apiResponse = response.data;

    // Check if response has data
    if (apiResponse?.data) {
      return apiResponse.data;
    }

    // If no data but has success message, return empty object
    if (apiResponse?.message?.includes('thành công')) {
      console.log('✅ Matrix created successfully, will refetch list');
      return {} as MatrixResponse;
    }

    throw new Error(apiResponse?.message || 'Không thể tạo ma trận');
  },

  updateMatrix: async (id: number, data: MatrixRequest): Promise<MatrixResponse> => {
    const response = await apiClient.put<ApiResponse<MatrixResponse>>(`${API_BASE}/${id}`, data);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // Handle ApiResponse wrapper
    const apiResponse = response.data;

    // Check if response has data
    if (apiResponse?.data) {
      return apiResponse.data;
    }

    // If no data but has success message, return empty object
    if (apiResponse?.message?.includes('thành công')) {
      console.log('✅ Matrix updated successfully, will refetch list');
      return {} as MatrixResponse;
    }

    throw new Error(apiResponse?.message || 'Không thể cập nhật ma trận');
  },

  deleteMatrix: async (id: number): Promise<void> => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || 'Không thể xóa ma trận');
    }
  },

  restoreMatrix: async (id: number): Promise<MatrixResponse> => {
    const response = await apiClient.put<ApiResponse<MatrixResponse>>(`${API_BASE}/${id}/${RESTORE}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể khôi phục ma trận');
    }

    return apiResponse.data;
  },
};

