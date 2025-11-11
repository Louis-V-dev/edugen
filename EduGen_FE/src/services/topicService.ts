import { API_BASE_URL } from '../constants/apiConstants';
import { TOPICS, RESTORE } from '../constants/topicConstant';
import type { TopicResponse, TopicRequest, ApiResponse } from '../types';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${TOPICS}`;

export const topicService = {

  getTopics: async (gradeId?: number, semesterId?: number): Promise<TopicResponse[]> => {
    const params = new URLSearchParams();
    if (gradeId) params.append('gradeId', gradeId.toString());
    if (semesterId) params.append('semesterId', semesterId.toString());

    const url = params.toString() ? `${API_BASE}?${params.toString()}` : API_BASE;
    const response = await apiClient.get<ApiResponse<TopicResponse[]>>(url);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || 'Không thể tải danh sách chủ đề');
    }

    return Array.isArray(apiResponse.data) ? apiResponse.data : [];
  },

  getTopic: async (id: number): Promise<TopicResponse> => {
    const response = await apiClient.get<ApiResponse<TopicResponse>>(`${API_BASE}/${id}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể tải thông tin chủ đề');
    }

    return apiResponse.data;
  },

  createTopic: async (data: TopicRequest): Promise<TopicResponse> => {
    const response = await apiClient.post<ApiResponse<TopicResponse>>(API_BASE, data);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;

    if (apiResponse?.data) {
      return apiResponse.data;
    }

    if (apiResponse?.message?.includes('thành công')) {
      console.log('✅ Topic created successfully, will refetch list');
      return {} as TopicResponse;
    }

    throw new Error(apiResponse?.message || 'Không thể tạo chủ đề');
  },

  updateTopic: async (id: number, data: TopicRequest): Promise<TopicResponse> => {
    const response = await apiClient.put<ApiResponse<TopicResponse>>(`${API_BASE}/${id}`, data);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;

    if (apiResponse?.data) {
      return apiResponse.data;
    }

    if (apiResponse?.message?.includes('thành công')) {
      console.log('✅ Topic updated successfully, will refetch list');
      return {} as TopicResponse;
    }

    throw new Error(apiResponse?.message || 'Không thể cập nhật chủ đề');
  },

  deleteTopic: async (id: number): Promise<void> => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || 'Không thể xóa chủ đề');
    }
  },

  restoreTopic: async (id: number): Promise<TopicResponse> => {
    const response = await apiClient.put<ApiResponse<TopicResponse>>(`${API_BASE}/${id}/${RESTORE}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;

    if (apiResponse?.data) {
      return apiResponse.data;
    }

    if (apiResponse?.message?.includes('thành công')) {
      console.log('✅ Topic restored successfully');
      return {} as TopicResponse;
    }

    throw new Error(apiResponse?.message || 'Không thể khôi phục chủ đề');
  },
};

