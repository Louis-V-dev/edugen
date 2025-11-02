import { useCallback, useState } from 'react';
import { levelService } from '../services/levelService';
import type { LevelResponse } from '../types';
import type { LevelRequest } from '../services/levelService';

export const useLevels = () => {
  const [levels, setLevels] = useState<LevelResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLevels = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await levelService.getLevels();
      setLevels(data || []);
    } catch (err) {
      console.error('Error fetching levels:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách mức độ';
      setError(message);
      setLevels([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchLevel = useCallback(async (id: number): Promise<LevelResponse | null> => {
    try {
      const data = await levelService.getLevel(id);
      return data;
    } catch (err) {
      console.error('Error fetching level:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải mức độ';
      setError(message);
      return null;
    }
  }, []);

  const createLevel = useCallback(async (data: LevelRequest): Promise<LevelResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const created = await levelService.createLevel(data);
      await fetchLevels(); // Refresh list
      return created;
    } catch (err) {
      console.error('Error creating level:', err);
      const message = err instanceof Error ? err.message : 'Không thể tạo mức độ';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchLevels]);

  const updateLevel = useCallback(async (id: number, data: LevelRequest): Promise<LevelResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await levelService.updateLevel(id, data);
      await fetchLevels(); // Refresh list
      return updated;
    } catch (err) {
      console.error('Error updating level:', err);
      const message = err instanceof Error ? err.message : 'Không thể cập nhật mức độ';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchLevels]);

  const deleteLevel = useCallback(async (id: number): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await levelService.deleteLevel(id);
      await fetchLevels(); // Refresh list
    } catch (err) {
      console.error('Error deleting level:', err);
      const message = err instanceof Error ? err.message : 'Không thể xóa mức độ';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [fetchLevels]);

  const restoreLevel = useCallback(async (id: number): Promise<LevelResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const restored = await levelService.restoreLevel(id);
      await fetchLevels(); // Refresh list
      return restored;
    } catch (err) {
      console.error('Error restoring level:', err);
      const message = err instanceof Error ? err.message : 'Không thể khôi phục mức độ';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchLevels]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    levels,
    isLoading,
    error,
    fetchLevels,
    fetchLevel,
    createLevel,
    updateLevel,
    deleteLevel,
    restoreLevel,
    clearError,
  };
};

