import { API_BASE_URL } from '../constants/apiConstants';
import {
  LESSONS,
  RESTORE,
  ERROR_LOAD_LESSONS,
  ERROR_LOAD_LESSON,
  ERROR_CREATE_LESSON,
  ERROR_UPDATE_LESSON,
  ERROR_DELETE_LESSON,
  ERROR_RESTORE_LESSON,
} from '../constants/lessonConstant';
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
      throw new Error(apiResponse?.message || ERROR_LOAD_LESSONS);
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
      throw new Error(apiResponse?.message || ERROR_LOAD_LESSON);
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
      throw new Error(apiResponse?.message || ERROR_CREATE_LESSON);
    }
  },

  updateLesson: async (id: number, data: LessonRequest): Promise<void> => {
    const response = await apiClient.put<ApiResponse<void>>(`${API_BASE}/${id}`, data);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || ERROR_UPDATE_LESSON);
    }
  },

  deleteLesson: async (id: number): Promise<void> => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || ERROR_DELETE_LESSON);
    }
  },

  restoreLesson: async (id: number): Promise<void> => {
    const response = await apiClient.put<ApiResponse<void>>(`${API_BASE}/${id}/${RESTORE}`);

    if (response.status >= 400) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const apiResponse = response.data;
    if (!apiResponse?.success) {
      throw new Error(apiResponse?.message || ERROR_RESTORE_LESSON);
    }
  },
};

