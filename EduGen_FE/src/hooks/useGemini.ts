// Hook for Gemini AI

import { useCallback, useState } from 'react';
import { geminiService } from '../services/geminiService';
import type { GenerateQuestionRequest, GenerateQuestionResponse } from '../types/gemini';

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

  return {
    isGenerating,
    error,
    lastResponse,
    generateQuestions,
    clearError,
    clearResponse,
  };
};

