import { useCallback, useState } from 'react';
import { matrixDetailService } from '../services/matrixDetailService';
import type { PageResponse, SearchMatrixDetailsParams } from '../services/matrixDetailService';
import type { MatrixDetailResponse, MatrixDetailRequest } from '../types';

export const useMatrixDetails = () => {
  const [matrixDetails, setMatrixDetails] = useState<MatrixDetailResponse[]>([]);
  const [pageData, setPageData] = useState<PageResponse<MatrixDetailResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMatrixDetails = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await matrixDetailService.getMatrixDetails();
      setMatrixDetails(data || []);
    } catch (err) {
      console.error('Error fetching matrix details:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách chi tiết ma trận';
      setError(message);
      setMatrixDetails([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const searchMatrixDetails = useCallback(async (params: SearchMatrixDetailsParams) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await matrixDetailService.searchMatrixDetails(params);
      setPageData(data);
      setMatrixDetails(data.data || []);
    } catch (err) {
      console.error('Error searching matrix details:', err);
      const message = err instanceof Error ? err.message : 'Không thể tìm kiếm chi tiết ma trận';
      setError(message);
      setMatrixDetails([]);
      setPageData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchMatrixDetail = useCallback(async (id: number): Promise<MatrixDetailResponse | null> => {
    try {
      return await matrixDetailService.getMatrixDetail(id);
    } catch (err) {
      console.error('Error fetching matrix detail:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải chi tiết ma trận';
      setError(message);
      return null;
    }
  }, []);

  const createMatrixDetail = useCallback(async (data: MatrixDetailRequest): Promise<MatrixDetailResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const created = await matrixDetailService.createMatrixDetail(data);
      // Force refetch to get fresh data from API
      const freshData = await matrixDetailService.getMatrixDetails();
      setMatrixDetails(freshData || []);
      return created;
    } catch (err) {
      console.error('❌ Error creating matrix detail:', err);
      const message = err instanceof Error ? err.message : 'Không thể tạo chi tiết ma trận';

      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateMatrixDetail = useCallback(async (id: number, data: MatrixDetailRequest): Promise<MatrixDetailResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await matrixDetailService.updateMatrixDetail(id, data);
      // Force refetch to get fresh data from API
      const freshData = await matrixDetailService.getMatrixDetails();
      setMatrixDetails(freshData || []);
      return updated;
    } catch (err) {
      console.error('Error updating matrix detail:', err);
      const message = err instanceof Error ? err.message : 'Không thể cập nhật chi tiết ma trận';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteMatrixDetail = useCallback(async (id: number): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await matrixDetailService.deleteMatrixDetail(id);
      // Force refetch to get fresh data from API
      const freshData = await matrixDetailService.getMatrixDetails();
      setMatrixDetails(freshData || []);
    } catch (err) {
      console.error('Error deleting matrix detail:', err);
      const message = err instanceof Error ? err.message : 'Không thể xóa chi tiết ma trận';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const restoreMatrixDetail = useCallback(async (id: number): Promise<MatrixDetailResponse | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const restored = await matrixDetailService.restoreMatrixDetail(id);
      // Force refetch to get fresh data from API
      const freshData = await matrixDetailService.getMatrixDetails();
      setMatrixDetails(freshData || []);
      return restored;
    } catch (err) {
      console.error('Error restoring matrix detail:', err);
      const message = err instanceof Error ? err.message : 'Không thể khôi phục chi tiết ma trận';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    matrixDetails,
    pageData,
    isLoading,
    error,
    fetchMatrixDetails,
    searchMatrixDetails,
    fetchMatrixDetail,
    createMatrixDetail,
    updateMatrixDetail,
    deleteMatrixDetail,
    restoreMatrixDetail,
    clearError,
  };
};
