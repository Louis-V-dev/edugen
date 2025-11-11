import { API_BASE_URL } from '../constants/apiConstants';
import { LESSONS, RESTORE } from '../constants/lessonConstant';
import type { LessonResponse, LessonRequest, ApiResponse } from '../types';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${LESSONS}`;

export const lessonService = {

  getLessons: async (gradeId?: number): Promise<LessonResponse[]> => {
    const params = new URLSearchParams();
    if (gradeId) params.append('gradeId', gradeId.toString());

    const url = params.toString() ? `${API_BASE}?${params.toString()}` : API_BASE;
    const response = await apiClient.get<ApiResponse<LessonResponse[]>>(url);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || 'Không thể tải danh sách bài học');
    }

    return Array.isArray(apiResponse.data) ? apiResponse.data : [];
  },

  getLesson: async (id: number): Promise<LessonResponse> => {
    const response = await apiClient.get<ApiResponse<LessonResponse>>(`${API_BASE}/${id}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success || !apiResponse.data) {
      throw new Error(apiResponse?.message || 'Không thể tải thông tin bài học');
    }

    return apiResponse.data;
  },

  createLesson: async (data: LessonRequest): Promise<void> => {
    const response = await apiClient.post<ApiResponse<void>>(API_BASE, data);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || 'Không thể tạo bài học');
    }
  },

  updateLesson: async (id: number, data: LessonRequest): Promise<void> => {
    const response = await apiClient.put<ApiResponse<void>>(`${API_BASE}/${id}`, data);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || 'Không thể cập nhật bài học');
    }
  },

  deleteLesson: async (id: number): Promise<void> => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || 'Không thể xóa bài học');
    }
  },

  restoreLesson: async (id: number): Promise<void> => {
    const response = await apiClient.put<ApiResponse<void>>(`${API_BASE}/${id}/${RESTORE}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || 'Không thể khôi phục bài học');
    }
  },
};

