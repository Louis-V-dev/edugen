// Gemini AI service

import axios from 'axios';
import type { ApiResponse } from '../types/api';
import type { GenerateQuestionRequest, GenerateQuestionResponse, GenerateLessonPlanRequest, GenerateLessonPlanResponse } from '../types/gemini';
import type { LessonPlanResponseDto } from '../types/lesson-plan';
import { GEMINI_GENERATE, GEMINI_GENERATE_LESSON_PLAN } from '../constants/geminiConstant';
import { API_BASE_URL } from '../constants/apiConstants';
import { useAuthStore } from '../store/useAuthStore';

// Tạo axios instance riêng cho Gemini với timeout dài hơn (120 giây)
// Vì việc generate câu hỏi có thể mất nhiều thời gian do delay giữa các câu hỏi và retry logic
const geminiApiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000, // 120 giây (2 phút) - đủ cho việc tạo nhiều câu hỏi với delay
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true,
  validateStatus: (status) => status < 500
});

// Request interceptor: Add access token to headers (giống apiClient)
geminiApiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().getToken();
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const geminiService = {
  /**
   * Generate questions using AI
   * POST /api/gemini/generate
   * Sử dụng geminiApiClient với timeout dài hơn để tránh timeout khi tạo nhiều câu hỏi
   */
  generateQuestions: async (request: GenerateQuestionRequest): Promise<GenerateQuestionResponse> => {
    try {
      const response = await geminiApiClient.post<ApiResponse<string>>(GEMINI_GENERATE, request);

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

  /**
   * Generate lesson plan using AI
   * POST /api/gemini/lesson-plan/generate
   * Sử dụng geminiApiClient với timeout dài hơn để tránh timeout khi tạo giáo án
   */
  generateLessonPlan: async (request: GenerateLessonPlanRequest): Promise<GenerateLessonPlanResponse> => {
    try {
      const response = await geminiApiClient.post<ApiResponse<LessonPlanResponseDto>>(GEMINI_GENERATE_LESSON_PLAN, request);

      if (response.status >= 400) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const apiResponse = response.data;
      if (!apiResponse?.success) {
        throw new Error(apiResponse?.message || 'Không thể generate giáo án');
      }

      return {
        success: true,
        message: apiResponse.message || 'Generate giáo án thành công',
        data: apiResponse.data ? {
          id: apiResponse.data.id,
          gradeId: apiResponse.data.gradeId ?? undefined,
          lessonId: apiResponse.data.lessonId ?? undefined,
          title: apiResponse.data.title,
          duration: apiResponse.data.duration ?? undefined,
          students: apiResponse.data.students ?? undefined,
          objectives: apiResponse.data.objectives || [],
          materials: apiResponse.data.materials || [],
          activities: (apiResponse.data.activities || []).map(act => ({
            uid: act.uid ?? undefined,
            title: act.title,
            description: act.description ?? undefined,
            duration: act.duration ?? undefined,
            type: act.type ?? 'MAIN_ACTIVITY',
            order: act.order ?? 0,
          })),
          assessment: apiResponse.data.assessment ? {
            type: apiResponse.data.assessment.type ?? 'FORMATIVE',
            questions: apiResponse.data.assessment.questions || [],
            criteria: apiResponse.data.assessment.criteria || [],
            points: apiResponse.data.assessment.points ?? undefined,
          } : undefined,
          status: apiResponse.data.status ?? 'draft',
        } : undefined,
        timestamp: apiResponse.timestamp,
      };
    } catch (error) {
      console.error('Error generating lesson plan:', error);
      const message = error instanceof Error ? error.message : 'Đã xảy ra lỗi khi generate giáo án';
      throw new Error(message);
    }
  },
};

