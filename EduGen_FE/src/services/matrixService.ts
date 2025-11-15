import { API_BASE_URL } from '../constants/apiConstants';
import { MATRICES, RESTORE } from '../constants/matrixConstant';
import type { MatrixResponse, MatrixRequest, ApiResponse, MatrixWithDetailsRequest, MatrixTableResponse } from '../types';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${MATRICES}`;

// Backend returns PageResponse with structure: { data: T[], page, size, totalElements, totalPages, last }
export interface PageResponse<T> {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface SearchMatricesParams {
  keyword?: string;
  gradeId?: number;
  page?: number;
  size?: number;
  sort?: string;
}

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

  searchMatrices: async (params: SearchMatricesParams): Promise<PageResponse<MatrixResponse>> => {
    const queryParams = new URLSearchParams();

    if (params.keyword) queryParams.append('keyword', params.keyword);
    if (params.gradeId) queryParams.append('gradeId', params.gradeId.toString());
    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size !== undefined) queryParams.append('size', params.size.toString());
    if (params.sort) queryParams.append('sort', params.sort);

    const url = `${API_BASE}/search?${queryParams.toString()}`;
    const response = await apiClient.get<ApiResponse<PageResponse<MatrixResponse>>>(url);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể tìm kiếm ma trận');
    }

    return apiResponse.data;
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

  getMatricesByCreatorId: async (creatorId: number): Promise<MatrixResponse[]> => {
    const response = await apiClient.get<ApiResponse<MatrixResponse[]>>(`${API_BASE}/creator/${creatorId}`);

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

  createMatrix: async (data: MatrixRequest): Promise<MatrixResponse> => {
    try {
      const response = await apiClient.post<ApiResponse<MatrixResponse>>(API_BASE, data);

      // Handle ApiResponse wrapper
      const apiResponse = response.data;

      if (response.status >= 400) {
        // Extract error message from response body
        const errorMessage = apiResponse?.message || response.statusText || `HTTP ${response.status}`;
        throw new Error(errorMessage);
      }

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
    } catch (error: any) {
      // Handle axios error (when axios throws)
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      // Re-throw if already an Error instance
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(error?.message || 'Không thể tạo ma trận');
    }
  },

  createMatrixWithDetails: async (data: MatrixWithDetailsRequest): Promise<MatrixResponse> => {
    const response = await apiClient.post<ApiResponse<MatrixResponse>>(`${API_BASE}/with-details`, data);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể tạo ma trận kèm chi tiết');
    }

    return apiResponse.data;
  },

  getMatrixTable: async (id: number): Promise<MatrixTableResponse> => {
    const response = await apiClient.get<ApiResponse<MatrixTableResponse>>(`${API_BASE}/${id}/table`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể tải ma trận dạng bảng');
    }

    return apiResponse.data;
  },

  updateMatrix: async (id: number, data: MatrixRequest): Promise<MatrixResponse> => {
    try {
      const response = await apiClient.put<ApiResponse<MatrixResponse>>(`${API_BASE}/${id}`, data);

      // Handle ApiResponse wrapper
      const apiResponse = response.data;

      if (response.status >= 400) {
        // Extract error message from response body
        const errorMessage = apiResponse?.message || response.statusText || `HTTP ${response.status}`;
        throw new Error(errorMessage);
      }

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
    } catch (error: any) {
      // Handle axios error (when axios throws)
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      // Re-throw if already an Error instance
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(error?.message || 'Không thể cập nhật ma trận');
    }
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

  // Export function
  exportToExcel: async (matrixId: number): Promise<void> => {
    const response = await apiClient.get(`${API_BASE}/${matrixId}/export/excel`, {
      responseType: 'blob',
    });
    if (response.status >= 400) {
      throw new Error('Không thể xuất ma trận');
    }
    const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `matrix_${matrixId}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },

  // Import function
  importFromExcel: async (file: File): Promise<{ matrixId: number; matrixName: string; detailsImported: number; entitiesCreated: number; message: string }> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<ApiResponse<{ matrixId: number; matrixName: string; detailsImported: number; entitiesCreated: number; message: string }>>(
      `${API_BASE}/import/excel`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể nhập ma trận');
    }

    return apiResponse.data;
  },
};

