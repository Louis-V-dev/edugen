// Gemini AI service

import { apiClient } from './api';
import type { ApiResponse } from '../types/api';
import type { GenerateQuestionRequest, GenerateQuestionResponse } from '../types/gemini';
import { GEMINI_GENERATE } from '../constants/geminiConstant';

export const geminiService = {
  /**
   * Generate questions using AI
   * POST /api/gemini/generate
   */
  generateQuestions: async (request: GenerateQuestionRequest): Promise<GenerateQuestionResponse> => {
    try {
      const response = await apiClient.post<ApiResponse<string>>(GEMINI_GENERATE, request);

      if (response.status >= 400) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const apiResponse = response.data;
      if (!apiResponse?.success) {
        throw new Error(apiResponse?.message || 'Không thể generate câu hỏi');
      }

      return {
        success: true,
        message: apiResponse.message || 'Generate câu hỏi thành công',
        data: apiResponse.data,
        timestamp: apiResponse.timestamp,
      };
    } catch (error) {
      console.error('Error generating questions:', error);
      const message = error instanceof Error ? error.message : 'Đã xảy ra lỗi khi generate câu hỏi';
      throw new Error(message);
    }
  },
};

