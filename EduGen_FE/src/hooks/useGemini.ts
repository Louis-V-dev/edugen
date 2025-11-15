// Hook for Gemini AI

import { useCallback, useState } from 'react';
import { geminiService } from '../services/geminiService';
import type { GenerateQuestionRequest, GenerateQuestionResponse, GenerateLessonPlanRequest, GenerateLessonPlanResponse } from '../types/gemini';

export const useGemini = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResponse, setLastResponse] = useState<GenerateQuestionResponse | null>(null);

  const generateQuestions = useCallback(async (request: GenerateQuestionRequest): Promise<GenerateQuestionResponse> => {
    setIsGenerating(true);
    setError(null);
    setLastResponse(null);

    try {
      const response = await geminiService.generateQuestions(request);
      setLastResponse(response);
      return response;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Đã xảy ra lỗi khi generate câu hỏi';
      setError(message);
      throw err;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearResponse = useCallback(() => {
    setLastResponse(null);
  }, []);

  const [isGeneratingLessonPlan, setIsGeneratingLessonPlan] = useState(false);
  const [lessonPlanError, setLessonPlanError] = useState<string | null>(null);
  const [lastLessonPlanResponse, setLastLessonPlanResponse] = useState<GenerateLessonPlanResponse | null>(null);

  const generateLessonPlan = useCallback(async (request: GenerateLessonPlanRequest): Promise<GenerateLessonPlanResponse> => {
    setIsGeneratingLessonPlan(true);
    setLessonPlanError(null);
    setLastLessonPlanResponse(null);

    try {
      const response = await geminiService.generateLessonPlan(request);
      setLastLessonPlanResponse(response);
      return response;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Đã xảy ra lỗi khi generate giáo án';
      setLessonPlanError(message);
      throw err;
    } finally {
      setIsGeneratingLessonPlan(false);
    }
  }, []);

  const clearLessonPlanError = useCallback(() => {
    setLessonPlanError(null);
  }, []);

  const clearLessonPlanResponse = useCallback(() => {
    setLastLessonPlanResponse(null);
  }, []);

  return {
    isGenerating,
    error,
    lastResponse,
    generateQuestions,
    clearError,
    clearResponse,
    // Lesson plan generation
    isGeneratingLessonPlan,
    lessonPlanError,
    lastLessonPlanResponse,
    generateLessonPlan,
    clearLessonPlanError,
    clearLessonPlanResponse,
  };
};

