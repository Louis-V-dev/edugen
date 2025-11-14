import { API_BASE_URL } from '../constants/apiConstants';
import { apiClient } from './api';
import type { ApiResponse } from '../types/api';
import type { Passage } from '../types/passage';

const PASSAGES_RESOURCE = 'passages';
const API_BASE = `${API_BASE_URL}/${PASSAGES_RESOURCE}`;

export interface PassageQueryParams {
  skillId?: number;
}

export interface CreatePassagePayload {
  title: string;
  content: string;
  skillId?: number;
}

export interface UpdatePassagePayload {
  title: string;
  content: string;
  skillId?: number;
}

export const passageService = {
  getPassages: async (params?: PassageQueryParams): Promise<ApiResponse<Passage[]>> => {
    try {
      const queryParams = new URLSearchParams();
      if (params?.skillId) {
        queryParams.append('skillId', String(params.skillId));
      }
      const url = queryParams.toString() ? `${API_BASE}?${queryParams.toString()}` : API_BASE;
      const response = await apiClient.get<ApiResponse<Passage[]>>(url);
      
      // Axios response structure: response.data contains ApiResponse
      if (response.status >= 400) {
        throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching passages:', error);
      const message = error instanceof Error ? error.message : 'Đã xảy ra lỗi khi tải danh sách đoạn văn';
      throw new Error(message);
    }
  },

  getPassage: async (id: number): Promise<ApiResponse<Passage>> => {
    try {
      const response = await apiClient.get<ApiResponse<Passage>>(`${API_BASE}/${id}`);
      if (response.status >= 400) {
        throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      return response.data;
    } catch (error) {
      console.error('Error fetching passage:', error);
      throw error;
    }
  },

  createPassage: async (data: CreatePassagePayload): Promise<ApiResponse<Passage>> => {
    try {
      const response = await apiClient.post<ApiResponse<Passage>>(API_BASE, data);
      if (response.status >= 400) {
        throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      return response.data;
    } catch (error) {
      console.error('Error creating passage:', error);
      throw error;
    }
  },

  updatePassage: async (id: number, data: UpdatePassagePayload): Promise<ApiResponse<Passage>> => {
    try {
      const response = await apiClient.put<ApiResponse<Passage>>(`${API_BASE}/${id}`, data);
      if (response.status >= 400) {
        throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      return response.data;
    } catch (error) {
      console.error('Error updating passage:', error);
      throw error;
    }
  },

  deletePassage: async (id: number): Promise<ApiResponse<void>> => {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);
      if (response.status >= 400) {
        throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      return response.data;
    } catch (error) {
      console.error('Error deleting passage:', error);
      throw error;
    }
  },

  restorePassage: async (id: number): Promise<ApiResponse<Passage>> => {
    try {
      const response = await apiClient.put<ApiResponse<Passage>>(`${API_BASE}/${id}/restore`, {});
      if (response.status >= 400) {
        throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      return response.data;
    } catch (error) {
      console.error('Error restoring passage:', error);
      throw error;
    }
  },
};

