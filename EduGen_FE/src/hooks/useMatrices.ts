import { useCallback, useState } from 'react';
import { matrixService } from '../services/matrixService';
import type { PageResponse, SearchMatricesParams } from '../services/matrixService';
import type { MatrixResponse, MatrixRequest } from '../types';

export const useMatrices = () => {
  const [matrices, setMatrices] = useState<MatrixResponse[]>([]);
  const [pageData, setPageData] = useState<PageResponse<MatrixResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMatrices = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await matrixService.getMatrices();
      setMatrices(data || []);
    } catch (err) {
      console.error('Error fetching matrices:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách ma trận';
      setError(message);
      setMatrices([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const searchMatrices = useCallback(async (params: SearchMatricesParams) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await matrixService.searchMatrices(params);
      setPageData(data);
      setMatrices(data.data || []);
    } catch (err) {
      console.error('Error searching matrices:', err);
      const message = err instanceof Error ? err.message : 'Không thể tìm kiếm ma trận';
      setError(message);
      setMatrices([]);
      setPageData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchMatricesByCreatorId = useCallback(async (creatorId: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await matrixService.getMatricesByCreatorId(creatorId);
      setMatrices(data || []);
      // Create a simple pageData for compatibility
      setPageData({
        data: data || [],
        page: 0,
        size: data?.length || 0,
        totalElements: data?.length || 0,
        totalPages: 1,
        last: true,
      });
    } catch (err) {
      console.error('Error fetching matrices by creator ID:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách ma trận';
      setError(message);
      setMatrices([]);
      setPageData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchMatrix = useCallback(async (id: number): Promise<MatrixResponse | null> => {
    try {
      const data = await matrixService.getMatrix(id);
      return data;
    } catch (err) {
      console.error('Error fetching matrix:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải ma trận';
      setError(message);
      return null;
    }
  }, []);

  const createMatrix = useCallback(async (data: MatrixRequest): Promise<MatrixResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const created = await matrixService.createMatrix(data);
      await fetchMatrices(); // Refresh list
      return created;
    } catch (err) {
      console.error('Error creating matrix:', err);
      const message = err instanceof Error ? err.message : 'Không thể tạo ma trận';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchMatrices]);

  const updateMatrix = useCallback(async (id: number, data: MatrixRequest): Promise<MatrixResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await matrixService.updateMatrix(id, data);
      await fetchMatrices(); // Refresh list
      return updated;
    } catch (err) {
      console.error('Error updating matrix:', err);
      const message = err instanceof Error ? err.message : 'Không thể cập nhật ma trận';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchMatrices]);

  const deleteMatrix = useCallback(async (id: number): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await matrixService.deleteMatrix(id);
      await fetchMatrices(); // Refresh list
    } catch (err) {
      console.error('Error deleting matrix:', err);
      const message = err instanceof Error ? err.message : 'Không thể xóa ma trận';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [fetchMatrices]);

  const restoreMatrix = useCallback(async (id: number): Promise<MatrixResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const restored = await matrixService.restoreMatrix(id);
      await fetchMatrices(); // Refresh list
      return restored;
    } catch (err) {
      console.error('Error restoring matrix:', err);
      const message = err instanceof Error ? err.message : 'Không thể khôi phục ma trận';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchMatrices]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    matrices,
    pageData,
    isLoading,
    error,
    fetchMatrices,
    searchMatrices,
    fetchMatricesByCreatorId,
    fetchMatrix,
    createMatrix,
    updateMatrix,
    deleteMatrix,
    restoreMatrix,
    clearError,
  };
};

