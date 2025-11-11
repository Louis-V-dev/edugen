import { API_BASE_URL } from '../constants/apiConstants';
import { MATRIX_DETAILS, RESTORE } from '../constants/matrixConstant';
import type { MatrixDetailResponse, MatrixDetailRequest, ApiResponse } from '../types';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${MATRIX_DETAILS}`;

// Backend returns PageResponse with structure: { data: T[], page, size, totalElements, totalPages, last }
export interface PageResponse<T> {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface SearchMatrixDetailsParams {
  keyword?: string;
  matrixId?: number;
  topicId?: number;
  page?: number;
  size?: number;
  sort?: string;
}

export const matrixDetailService = {

  getMatrixDetails: async (): Promise<MatrixDetailResponse[]> => {
    const response = await apiClient.get<ApiResponse<MatrixDetailResponse[]>>(API_BASE);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || 'Không thể tải danh sách chi tiết ma trận');
    }

    return Array.isArray(apiResponse.data) ? apiResponse.data : [];
  },

  searchMatrixDetails: async (params: SearchMatrixDetailsParams): Promise<PageResponse<MatrixDetailResponse>> => {
    const queryParams = new URLSearchParams();

    if (params.keyword) queryParams.append('keyword', params.keyword);
    if (params.matrixId) queryParams.append('matrixId', params.matrixId.toString());
    if (params.topicId) queryParams.append('topicId', params.topicId.toString());
    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size !== undefined) queryParams.append('size', params.size.toString());
    if (params.sort) queryParams.append('sort', params.sort);

    const url = `${API_BASE}/search?${queryParams.toString()}`;
    const response = await apiClient.get<ApiResponse<PageResponse<MatrixDetailResponse>>>(url);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể tìm kiếm chi tiết ma trận');
    }

    return apiResponse.data;
  },

  getMatrixDetail: async (id: number): Promise<MatrixDetailResponse> => {
    const response = await apiClient.get<ApiResponse<MatrixDetailResponse>>(`${API_BASE}/${id}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể tải thông tin chi tiết ma trận');
    }

    return apiResponse.data;
  },

  createMatrixDetail: async (data: MatrixDetailRequest): Promise<MatrixDetailResponse> => {
    const response = await apiClient.post<ApiResponse<MatrixDetailResponse>>(API_BASE, data);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // Handle ApiResponse wrapper
    const apiResponse = response.data;

    // Check if response has data, even if success flag might be missing or falsy
    if (apiResponse?.data) {
      return apiResponse.data;
    }

    // If no data but has success message, return empty object to indicate success
    // The hook will handle refetching the list
    if (apiResponse?.message?.includes('thành công')) {
      console.log('✅ Matrix detail created successfully, will refetch list');
      return {} as MatrixDetailResponse;
    }

    throw new Error(apiResponse?.message || 'Không thể tạo chi tiết ma trận');
  },

  updateMatrixDetail: async (id: number, data: MatrixDetailRequest): Promise<MatrixDetailResponse> => {
    const response = await apiClient.put<ApiResponse<MatrixDetailResponse>>(`${API_BASE}/${id}`, data);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể cập nhật chi tiết ma trận');
    }

    return apiResponse.data;
  },

  deleteMatrixDetail: async (id: number): Promise<void> => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || 'Không thể xóa chi tiết ma trận');
    }
  },

  restoreMatrixDetail: async (id: number): Promise<MatrixDetailResponse> => {
    const response = await apiClient.put<ApiResponse<MatrixDetailResponse>>(`${API_BASE}/${id}/${RESTORE}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // Handle ApiResponse wrapper
    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể khôi phục chi tiết ma trận');
    }

    return apiResponse.data;
  },
};

