import { EXAMS, EXAMS_FROM_MATRIX } from '../constants/examConstant';
import type { ExamRequest, ExamResponseDto } from '../types';
import { apiClient } from './api';

export const examService = {
  getExams: async (): Promise<ExamResponseDto[]> => {
    const response = await apiClient.get<ExamResponseDto[]>(`/${EXAMS}`);
    if (response.status >= 400) {
      throw new Error(response.statusText || `HTTP ${response.status}`);
    }
    const payload = response.data;
    if (Array.isArray(payload)) {
      return payload;
    }
    return [];
  },

  createFromMatrix: async (payload: ExamRequest): Promise<ExamResponseDto> => {
    const url = `/${EXAMS}/${EXAMS_FROM_MATRIX}`;
    const response = await apiClient.post<ExamResponseDto>(url, payload);
    if (response.status >= 400) {
      const errorMessage =
        typeof response.data === 'object' && response.data !== null && 'message' in response.data
          ? // @ts-expect-error runtime guard
            response.data.message
          : response.statusText || `HTTP ${response.status}`;
      throw new Error(errorMessage);
    }
    if (!response.data) {
      throw new Error('Không thể tạo đề thi từ ma trận');
    }
    return response.data;
  },

  getExamById: async (examId: number): Promise<ExamResponseDto> => {
    const response = await apiClient.get<ExamResponseDto>(`/${EXAMS}/${examId}`);
    if (response.status >= 400 || !response.data) {
      throw new Error(response.statusText || `Không thể tải chi tiết đề thi ${examId}`);
    }
    return response.data;
  },
};


