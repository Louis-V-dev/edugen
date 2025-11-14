import { useCallback, useState } from 'react';
import type { Passage } from '../types';
import { passageService, type CreatePassagePayload, type UpdatePassagePayload } from '../services/passageService';
import type { ApiResponse } from '../types/api';

export const usePassages = () => {
  const [passages, setPassages] = useState<Passage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPassages = useCallback(async (skillId?: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await passageService.getPassages(skillId ? { skillId } : undefined);
      // Response is already ApiResponse<Passage[]>, so data field contains the array
      const items = response.data ?? [];
      setPassages(items);
    } catch (err) {
      console.error('Failed to fetch passages', err);
      const errorMessage = err instanceof Error ? err.message : 'Không thể tải danh sách đoạn văn';
      setError(errorMessage);
      setPassages([]);
      
      // Log connection errors specifically
      if (errorMessage.includes('ERR_CONNECTION_REFUSED') || errorMessage.includes('Network Error')) {
        console.error('⚠️ Backend không kết nối được. Vui lòng kiểm tra:');
        console.error('1. Backend có đang chạy không?');
        console.error('2. Backend có đang lắng nghe trên port 8080 không?');
        console.error('3. CORS có được cấu hình đúng không?');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchPassage = useCallback(async (id: number): Promise<ApiResponse<Passage>> => {
    try {
      const response = await passageService.getPassage(id);
      return response;
    } catch (err) {
      console.error('Failed to fetch passage', err);
      throw err;
    }
  }, []);

  const createPassage = useCallback(async (data: CreatePassagePayload): Promise<ApiResponse<Passage>> => {
    try {
      const response = await passageService.createPassage(data);
      return response;
    } catch (err) {
      console.error('Failed to create passage', err);
      throw err;
    }
  }, []);

  const updatePassage = useCallback(async (id: number, data: UpdatePassagePayload): Promise<ApiResponse<Passage>> => {
    try {
      const response = await passageService.updatePassage(id, data);
      return response;
    } catch (err) {
      console.error('Failed to update passage', err);
      throw err;
    }
  }, []);

  const deletePassage = useCallback(async (id: number): Promise<ApiResponse<void>> => {
    try {
      const response = await passageService.deletePassage(id);
      return response;
    } catch (err) {
      console.error('Failed to delete passage', err);
      throw err;
    }
  }, []);

  const restorePassage = useCallback(async (id: number): Promise<ApiResponse<Passage>> => {
    try {
      const response = await passageService.restorePassage(id);
      return response;
    } catch (err) {
      console.error('Failed to restore passage', err);
      throw err;
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    passages,
    isLoading,
    error,
    fetchPassages,
    fetchPassage,
    createPassage,
    updatePassage,
    deletePassage,
    restorePassage,
    clearError,
  };
};

