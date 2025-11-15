import { EXAMS, EXAMS_FROM_MATRIX } from '../constants/examConstant';
import type { ExamRequest, ExamResponseDto } from '../types';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

export const examService = {
  getExams: async (): Promise<ExamResponseDto[]> => {
    const response = await apiClient.get<ApiResponse<ExamResponseDto[]>>(`/${EXAMS}`);
    if (response.status >= 400) {
      throw new Error(response.data?.message || response.statusText || `HTTP ${response.status}`);
    }
    if (response.data?.success && response.data.data) {
      return Array.isArray(response.data.data) ? response.data.data : [];
    }
    return [];
  },

  createFromMatrix: async (payload: ExamRequest): Promise<ExamResponseDto> => {
    const url = `/${EXAMS}/${EXAMS_FROM_MATRIX}`;
    const response = await apiClient.post<ApiResponse<ExamResponseDto>>(url, payload);
    if (response.status >= 400) {
      const errorMessage = response.data?.message || response.statusText || `HTTP ${response.status}`;
      throw new Error(errorMessage);
    }
    if (!response.data?.success || !response.data.data) {
      throw new Error(response.data?.message || 'Không thể tạo đề thi từ ma trận');
    }
    return response.data.data;
  },

  getExamById: async (examId: number): Promise<ExamResponseDto> => {
    try {
      const response = await apiClient.get<ApiResponse<ExamResponseDto>>(`/${EXAMS}/${examId}`);
      
      // Log for debugging
      if (import.meta.env.DEV) {
        console.log(`📋 getExamById response status: ${response.status}`);
        console.log(`📋 getExamById response data:`, response.data);
        console.log(`📋 getExamById request headers:`, response.config?.headers);
      }
      
      if (response.status >= 400) {
        const errorMessage = response.data?.message || response.statusText || `HTTP ${response.status}`;
        console.error(`❌ getExamById error: ${errorMessage}`);
        throw new Error(errorMessage);
      }
      
      if (!response.data?.success || !response.data.data) {
        throw new Error(response.data?.message || `Không thể tải chi tiết đề thi ${examId}`);
      }
      
      return response.data.data;
    } catch (error: any) {
      // Enhanced error handling
      if (error.response) {
        console.error(`❌ getExamById API error:`, {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data,
          headers: error.config?.headers,
        });
        throw new Error(error.response.data?.message || error.response.statusText || `HTTP ${error.response.status}`);
      }
      throw error;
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
  },

  verifyPassword: async (examId: number, password: string): Promise<boolean> => {
    try {
      const response = await apiClient.post<ApiResponse<boolean>>(
        `/${EXAMS}/${examId}/verify-password`,
        { password }
      );
      
      if (response.status >= 400) {
        const errorMessage = response.data?.message || response.statusText || `HTTP ${response.status}`;
        throw new Error(errorMessage);
      }
      
      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Không thể xác thực mật khẩu');
      }
      
      return response.data.data === true;
    } catch (error: any) {
      if (error.response) {
        // If 401, password is incorrect
        if (error.response.status === 401) {
          return false;
        }
        throw new Error(error.response.data?.message || error.response.statusText || `HTTP ${error.response.status}`);
      }
      throw error;
    }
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


