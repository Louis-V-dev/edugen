import { API_BASE_URL } from '../constants/apiConstants';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/attempts`;

export interface AttemptsRequest {
  userId: number;
  examId: number;
  startedAt?: string;
  completedAt?: string;
  score?: number;
  status?: string;
}

export interface AttemptsResponse {
  id: number;
  userId: number;
  examId: number;
  startedAt?: string;
  completedAt?: string;
  score?: number;
  status?: string;
  isDeleted?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
  // Extended fields from backend
  userName?: string;
  userEmail?: string;
  examName?: string;
  examTotalPoints?: number;
}

export const attemptsService = {
  /**
   * Lấy danh sách tất cả bài làm
   * GET /api/attempts
   */
  getAllAttempts: async (): Promise<AttemptsResponse[]> => {
    const response = await apiClient.get<AttemptsResponse[]>(API_BASE);
    if (response.status >= 400) {
      throw new Error(response.statusText || `HTTP ${response.status}`);
    }
    const payload = response.data;
    if (Array.isArray(payload)) {
      return payload;
    }
    return [];
  },

  /**
   * Lấy thông tin bài làm theo ID
   * GET /api/attempts/{id}
   */
  getAttemptById: async (id: number): Promise<AttemptsResponse> => {
    const response = await apiClient.get<AttemptsResponse>(`${API_BASE}/${id}`);
    if (response.status >= 400 || !response.data) {
      throw new Error(response.statusText || `Không thể tải chi tiết bài làm ${id}`);
    }
    return response.data;
  },

  /**
   * Lấy danh sách bài làm theo người dùng
   * GET /api/attempts/user/{userId}
   */
  getAttemptsByUserId: async (userId: number): Promise<AttemptsResponse[]> => {
    const response = await apiClient.get<AttemptsResponse[]>(`${API_BASE}/user/${userId}`);
    if (response.status >= 400) {
      throw new Error(response.statusText || `HTTP ${response.status}`);
    }
    const payload = response.data;
    if (Array.isArray(payload)) {
      return payload;
    }
    return [];
  },

  /**
   * Lấy danh sách bài làm theo đề thi
   * GET /api/attempts/exam/{examId}
   */
  getAttemptsByExamId: async (examId: number): Promise<AttemptsResponse[]> => {
    const response = await apiClient.get<AttemptsResponse[]>(`${API_BASE}/exam/${examId}`);
    if (response.status >= 400) {
      throw new Error(response.statusText || `HTTP ${response.status}`);
    }
    const payload = response.data;
    if (Array.isArray(payload)) {
      return payload;
    }
    return [];
  },

  /**
   * Tạo mới bài làm
   * POST /api/attempts
   */
  createAttempt: async (data: AttemptsRequest): Promise<AttemptsResponse> => {
    const response = await apiClient.post<AttemptsResponse>(API_BASE, data);
    if (response.status >= 400 || !response.data) {
      throw new Error(response.statusText || 'Không thể tạo bài làm');
    }
    return response.data;
  },

  /**
   * Bắt đầu làm bài
   * POST /api/attempts/start
   */
  startAttempt: async (userId: number, examId: number): Promise<AttemptsResponse> => {
    const response = await apiClient.post<AttemptsResponse>(
      `${API_BASE}/start?userId=${userId}&examId=${examId}`
    );
    if (response.status >= 400 || !response.data) {
      throw new Error(response.statusText || 'Không thể bắt đầu bài làm');
    }
    return response.data;
  },

  /**
   * Hoàn thành bài làm
   * PUT /api/attempts/{id}/complete
   */
  completeAttempt: async (id: number, score?: number): Promise<AttemptsResponse> => {
    const queryParams = score !== undefined ? `?score=${score}` : '';
    const response = await apiClient.put<AttemptsResponse>(
      `${API_BASE}/${id}/complete${queryParams}`
    );
    if (response.status >= 400 || !response.data) {
      throw new Error(response.statusText || 'Không thể hoàn thành bài làm');
    }
    return response.data;
  },

  /**
   * Cập nhật bài làm
   * PUT /api/attempts/{id}
   */
  updateAttempt: async (id: number, data: AttemptsRequest): Promise<AttemptsResponse> => {
    const response = await apiClient.put<AttemptsResponse>(`${API_BASE}/${id}`, data);
    if (response.status >= 400 || !response.data) {
      throw new Error(response.statusText || 'Không thể cập nhật bài làm');
    }
    return response.data;
  },

  /**
   * Xóa mềm bài làm
   * DELETE /api/attempts/{id}
   */
  deleteAttempt: async (id: number): Promise<void> => {
    await apiClient.delete(`${API_BASE}/${id}`);
  },

  /**
   * Khôi phục bài làm đã xóa
   * PUT /api/attempts/{id}/restore
   */
  restoreAttempt: async (id: number): Promise<AttemptsResponse> => {
    const response = await apiClient.put<AttemptsResponse>(`${API_BASE}/${id}/restore`);
    if (response.status >= 400 || !response.data) {
      throw new Error(response.statusText || 'Không thể khôi phục bài làm');
    }
    return response.data;
  },
};

