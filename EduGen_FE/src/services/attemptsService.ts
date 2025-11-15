import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

export interface AttemptsResponseDto {
  id: number;
  userId: number;
  examId: number;
  startedAt: string; // ISO datetime string
  completedAt?: string | null;
  score?: number | null;
  status: string; // 'IN_PROGRESS', 'COMPLETED', etc.
  isDeleted?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string | null;
  updatedBy?: string | null;
}

const ATTEMPTS_BASE = 'attempts';

export const attemptsService = {
  /**
   * Lấy tất cả attempts (chỉ ADMIN, TEACHER)
   */
  getAllAttempts: async (): Promise<AttemptsResponseDto[]> => {
    try {
      const response = await apiClient.get<AttemptsResponseDto[]>(`/${ATTEMPTS_BASE}`);
      
      if (response.status >= 400) {
        throw new Error(response.statusText || `HTTP ${response.status}`);
      }
      
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error('Failed to get all attempts:', error);
      throw error;
    }
  },

  /**
   * Lấy attempt theo ID
   */
  getAttemptById: async (attemptId: number): Promise<AttemptsResponseDto> => {
    try {
      const response = await apiClient.get<AttemptsResponseDto>(`/${ATTEMPTS_BASE}/${attemptId}`);
      
      if (response.status >= 400) {
        throw new Error(response.statusText || `HTTP ${response.status}`);
      }
      
      if (!response.data) {
        throw new Error('Không tìm thấy bài làm');
      }
      
      return response.data;
    } catch (error: any) {
      console.error('Failed to get attempt by id:', error);
      throw error;
    }
  },

  /**
   * Lấy attempts theo exam ID (chỉ ADMIN, TEACHER)
   */
  getAttemptsByExamId: async (examId: number): Promise<AttemptsResponseDto[]> => {
    try {
      const response = await apiClient.get<AttemptsResponseDto[]>(`/${ATTEMPTS_BASE}/exam/${examId}`);
      
      if (response.status >= 400) {
        throw new Error(response.statusText || `HTTP ${response.status}`);
      }
      
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error('Failed to get attempts by exam id:', error);
      throw error;
    }
  },

  /**
   * Lấy attempt đang IN_PROGRESS cho exam (tự động lấy userId từ token)
   */
  getInProgressAttempt: async (examId: number): Promise<AttemptsResponseDto | null> => {
    try {
      const response = await apiClient.get<ApiResponse<AttemptsResponseDto | null>>(
        `/${ATTEMPTS_BASE}/exam/${examId}/in-progress`
      );
      
      if (response.status >= 400) {
        throw new Error(response.data?.message || response.statusText || `HTTP ${response.status}`);
      }
      
      if (response.data?.success && response.data.data) {
        return response.data.data;
      }
      
      return null;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  /**
   * Bắt đầu làm bài (tự động lấy userId từ token)
   */
  startAttempt: async (examId: number): Promise<AttemptsResponseDto> => {
    const response = await apiClient.post<ApiResponse<AttemptsResponseDto>>(
      `/${ATTEMPTS_BASE}/start?examId=${examId}`
    );
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || response.statusText || `HTTP ${response.status}`);
    }
    
    if (!response.data?.success || !response.data.data) {
      throw new Error(response.data?.message || 'Không thể bắt đầu làm bài');
    }
    
    return response.data.data;
  },

  /**
   * Hoàn thành bài làm
   */
  completeAttempt: async (attemptId: number, score?: number): Promise<AttemptsResponseDto> => {
    const url = score !== undefined 
      ? `/${ATTEMPTS_BASE}/${attemptId}/complete?score=${score}`
      : `/${ATTEMPTS_BASE}/${attemptId}/complete`;
    
    const response = await apiClient.put<AttemptsResponseDto>(url);
    
    if (response.status >= 400) {
      throw new Error(response.statusText || `HTTP ${response.status}`);
    }
    
    if (!response.data) {
      throw new Error('Không thể hoàn thành bài làm');
    }
    
    return response.data;
  },
};

