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

  update: async (examId: number, payload: ExamRequest): Promise<ExamResponseDto> => {
    const response = await apiClient.put<ExamResponseDto>(`/${EXAMS}/${examId}`, payload);
    if (response.status >= 400) {
      const errorMessage =
        typeof response.data === 'object' && response.data !== null && 'message' in response.data
          ? // @ts-expect-error runtime guard
            response.data.message
          : response.statusText || `HTTP ${response.status}`;
      throw new Error(errorMessage);
    }
    if (!response.data) {
      throw new Error('Không thể cập nhật đề thi');
    }
    return response.data;
  },

  // Export functions
  exportToDoc: async (examId: number): Promise<void> => {
    const response = await apiClient.get(`/${EXAMS}/${examId}/export/doc`, {
      responseType: 'blob',
    });
    if (response.status >= 400) {
      throw new Error('Không thể xuất đề thi');
    }
    const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `exam_${examId}.docx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },

  exportToScorm: async (examId: number): Promise<void> => {
    const response = await apiClient.get(`/${EXAMS}/${examId}/export/scorm`, {
      responseType: 'blob',
    });
    if (response.status >= 400) {
      throw new Error('Không thể xuất đề thi SCORM');
    }
    const blob = new Blob([response.data], { type: 'application/zip' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `exam_${examId}_scorm.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },

  exportToQti: async (examId: number): Promise<void> => {
    const response = await apiClient.get(`/${EXAMS}/${examId}/export/qti`, {
      responseType: 'blob',
    });
    if (response.status >= 400) {
      throw new Error('Không thể xuất đề thi QTI');
    }
    const blob = new Blob([response.data], { type: 'application/xml' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `exam_${examId}_qti.xml`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },

  exportAnswerKey: async (examId: number): Promise<void> => {
    const response = await apiClient.get(`/${EXAMS}/${examId}/export/answer-key`, {
      responseType: 'blob',
    });
    if (response.status >= 400) {
      throw new Error('Không thể xuất đáp án');
    }
    const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `answer_key_${examId}.docx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },

  // Import functions
  importFromDoc: async (file: File, matrixId?: number, gradeId?: number): Promise<{ examId: number; examName: string; questionsImported: number; entitiesCreated: number; message: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    if (matrixId) formData.append('matrixId', matrixId.toString());
    if (gradeId) formData.append('gradeId', gradeId.toString());

    const response = await apiClient.post(`/${EXAMS}/import/doc`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    if (response.status >= 400) {
      throw new Error(response.data?.message || 'Không thể nhập đề thi');
    }
    return response.data;
  },

  importFromScorm: async (file: File, matrixId?: number, gradeId?: number): Promise<{ examId: number; examName: string; questionsImported: number; entitiesCreated: number; message: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    if (matrixId) formData.append('matrixId', matrixId.toString());
    if (gradeId) formData.append('gradeId', gradeId.toString());

    const response = await apiClient.post(`/${EXAMS}/import/scorm`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    if (response.status >= 400) {
      throw new Error(response.data?.message || 'Không thể nhập đề thi SCORM');
    }
    return response.data;
  },

  importFromQti: async (file: File, matrixId?: number, gradeId?: number): Promise<{ examId: number; examName: string; questionsImported: number; entitiesCreated: number; message: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    if (matrixId) formData.append('matrixId', matrixId.toString());
    if (gradeId) formData.append('gradeId', gradeId.toString());

    const response = await apiClient.post(`/${EXAMS}/import/qti`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    if (response.status >= 400) {
      throw new Error(response.data?.message || 'Không thể nhập đề thi QTI');
    }
    return response.data;
  },
};


