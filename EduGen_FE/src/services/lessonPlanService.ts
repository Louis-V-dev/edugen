import { API_BASE_URL } from '../constants/apiConstants';
import { LESSON_PLANS, RESTORE } from '../constants/lessonPlanConstant';
import type {
  LessonPlanResponseDto,
  LessonPlanPayload,
  PaginatedResponse,
} from '../types';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${LESSON_PLANS}`;

export interface GetLessonPlansParams {
  page?: number;
  limit?: number;
  grade?: string;
  status?: string;
}

export const lessonPlanService = {
  getLessonPlans: async (params?: GetLessonPlansParams) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', String(params.page));
    if (params?.limit) queryParams.append('limit', String(params.limit));
    if (params?.grade) queryParams.append('grade', params.grade);
    if (params?.status) queryParams.append('status', params.status);

    const queryString = queryParams.toString();
    const url = queryString ? `${API_BASE}?${queryString}` : API_BASE;
    
    const response = await apiClient.get<ApiResponse<PaginatedResponse<LessonPlanResponseDto>>>(url);
    return response;
  },


  getLessonPlan: async (id: string) => {
    const response = await apiClient.get<ApiResponse<LessonPlanResponseDto>>(`${API_BASE}/${id}`);
    return response;
  },


  createLessonPlan: async (data: LessonPlanPayload) => {
    const response = await apiClient.post<ApiResponse<LessonPlanResponseDto>>(API_BASE, data);
    return response;
  },


  updateLessonPlan: async (id: string, data: LessonPlanPayload) => {
    const response = await apiClient.put<ApiResponse<LessonPlanResponseDto>>(`${API_BASE}/${id}`, data);
    return response;
  },


  deleteLessonPlan: async (id: string) => {
    const response = await apiClient.delete<ApiResponse<void>>(`${API_BASE}/${id}`);
    return response;
  },


  restoreLessonPlan: async (id: string) => {
    const response = await apiClient.put<ApiResponse<LessonPlanResponseDto>>(`${API_BASE}/${id}/${RESTORE}`);
    return response;
  },

  exportToPdf: async (id: string) => {
    const response = await apiClient.get(`${API_BASE}/${id}/export/pdf`, {
      responseType: 'blob',
      timeout: 60000, // 60 giây để đủ thời gian generate PDF
    });
    return response.data; // Trả về blob data thay vì toàn bộ response object
  },
};

