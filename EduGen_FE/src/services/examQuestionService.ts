import { EXAM_QUESTIONS } from '../constants/examConstant';
import type { ExamQuestionRequestPayload, ExamQuestionResponseDto } from '../types';
import { apiClient } from './api';

export const examQuestionService = {
  addQuestion: async (payload: ExamQuestionRequestPayload): Promise<ExamQuestionResponseDto> => {
    const response = await apiClient.post<ExamQuestionResponseDto>(`/${EXAM_QUESTIONS}`, payload);
    if (response.status >= 400 || !response.data) {
      throw new Error(response.statusText || 'Không thể thêm câu hỏi vào đề thi');
    }
    return response.data;
  },

  getQuestionsByExam: async (examId: number): Promise<ExamQuestionResponseDto[]> => {
    const response = await apiClient.get<ExamQuestionResponseDto[]>(`/${EXAM_QUESTIONS}/exam/${examId}`);
    if (response.status >= 400) {
      throw new Error(response.statusText || 'Không thể tải danh sách câu hỏi của đề thi');
    }
    return Array.isArray(response.data) ? response.data : [];
  },

  deleteExamQuestion: async (examQuestionId: number): Promise<void> => {
    const response = await apiClient.delete(`/${EXAM_QUESTIONS}/${examQuestionId}`);
    if (response.status >= 400) {
      throw new Error(response.statusText || 'Không thể xóa câu hỏi khỏi đề thi');
    }
  },
};

