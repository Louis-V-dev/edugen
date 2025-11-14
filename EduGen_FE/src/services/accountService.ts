import { API_BASE_URL } from '../constants/apiConstants';
import type { AccountResponse, AccountRequest, AccountUpdateRequest, StudentRequest, ChangePasswordRequest } from '../types/account';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/accounts`;

export const accountService = {
  getAllAccounts: async (): Promise<AccountResponse[]> => {
    const response = await apiClient.get<ApiResponse<AccountResponse[]>>(API_BASE);
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    if (response.data?.success && response.data.data) {
      return Array.isArray(response.data.data) ? response.data.data : [];
    }
    return [];
  },

  getAccountById: async (id: string): Promise<AccountResponse> => {
    const response = await apiClient.get<ApiResponse<AccountResponse>>(`${API_BASE}/${id}`);
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Không thể tải tài khoản');
  },

  createAccount: async (data: AccountRequest): Promise<void> => {
    const response = await apiClient.post<ApiResponse<void>>(API_BASE, data);
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Không thể tạo tài khoản');
    }
  },

  updateAccount: async (id: string, data: AccountUpdateRequest): Promise<AccountResponse> => {
    const response = await apiClient.put<ApiResponse<AccountResponse>>(`${API_BASE}/${id}`, data);
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Không thể cập nhật tài khoản');
  },

  deleteAccount: async (id: string): Promise<void> => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Không thể xóa tài khoản');
    }
  },

  restoreAccount: async (id: string): Promise<AccountResponse> => {
    const response = await apiClient.put<ApiResponse<AccountResponse>>(`${API_BASE}/${id}/restore`, {});
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Không thể khôi phục tài khoản');
  },

  getAllTeachers: async (): Promise<AccountResponse[]> => {
    const response = await apiClient.get<ApiResponse<AccountResponse[]>>(`${API_BASE}/teachers`);
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    if (response.data?.success && response.data.data) {
      return Array.isArray(response.data.data) ? response.data.data : [];
    }
    return [];
  },

  getAllStudents: async (): Promise<AccountResponse[]> => {
    const response = await apiClient.get<ApiResponse<AccountResponse[]>>(`${API_BASE}/students`);
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    if (response.data?.success && response.data.data) {
      return Array.isArray(response.data.data) ? response.data.data : [];
    }
    return [];
  },

  createStudent: async (data: StudentRequest): Promise<void> => {
    const response = await apiClient.post<ApiResponse<void>>(`${API_BASE}/students`, data);
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Không thể tạo tài khoản học sinh');
    }
  },

  getCurrentUser: async (): Promise<AccountResponse> => {
    const response = await apiClient.get<ApiResponse<AccountResponse>>(`${API_BASE}/me`);
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Không thể tải thông tin tài khoản');
  },

  updateCurrentUserEmail: async (email: string): Promise<AccountResponse> => {
    const response = await apiClient.put<ApiResponse<AccountResponse>>(`${API_BASE}/me/email`, { email });
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Không thể cập nhật email');
  },

  updateCurrentUserPassword: async (data: ChangePasswordRequest): Promise<void> => {
    const response = await apiClient.put<ApiResponse<void>>(`${API_BASE}/me/password`, data);
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Không thể đổi mật khẩu');
    }
  },
};

