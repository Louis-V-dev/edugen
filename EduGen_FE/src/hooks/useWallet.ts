import { useCallback, useState } from 'react';
import { walletService } from '../services/walletService';
import type { UserWallet, WalletTransaction, ExchangePointsRequest, PageResponse } from '../types/wallet';
import type { ApiResponse } from '../types/api';
import { notify } from '../components/common/Toast';

export const useWallet = () => {
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  const fetchMyWallet = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await walletService.getMyWallet();
      if (response.data?.success && response.data.data) {
        setWallet(response.data.data);
        setIsLoading(false);
        return { success: true, data: response.data.data };
      }
      const errorMessage = response.data?.message || 'Không thể lấy thông tin wallet';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Lỗi khi lấy thông tin wallet';
      setError(errorMessage);
      setIsLoading(false);
      notify.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, []);

  const fetchUserWallet = useCallback(async (userId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await walletService.getUserWallet(userId);
      if (response.data?.success && response.data.data) {
        setWallet(response.data.data);
        setIsLoading(false);
        return { success: true, data: response.data.data };
      }
      const errorMessage = response.data?.message || 'Không thể lấy thông tin wallet';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Lỗi khi lấy thông tin wallet';
      setError(errorMessage);
      setIsLoading(false);
      notify.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, []);

  const exchangePoints = useCallback(async (request: ExchangePointsRequest) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await walletService.exchangePoints(request);
      if (response.data?.success && response.data.data) {
        setWallet(response.data.data);
        notify.success(response.data.message || 'Đổi điểm thành công');
        setIsLoading(false);
        return { success: true, data: response.data.data };
      }
      const errorMessage = response.data?.message || 'Đổi điểm thất bại';
      setError(errorMessage);
      setIsLoading(false);
      notify.error(errorMessage);
      return { success: false, error: errorMessage };
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Đổi điểm thất bại';
      setError(errorMessage);
      setIsLoading(false);
      notify.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, []);

  const fetchTransactionHistory = useCallback(async (pageNum: number = page, sizeNum: number = size) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await walletService.getTransactionHistory(pageNum, sizeNum);
      if (response.data?.success && response.data.data) {
        const pageResponse = response.data.data as PageResponse<WalletTransaction>;
        setTransactions(pageResponse.data || []);
        setTotal(pageResponse.totalElements || 0);
        setPage(pageResponse.page ?? pageNum);
        setSize(pageResponse.size ?? sizeNum);
        setTotalPages(pageResponse.totalPages || 0);
        setIsLoading(false);
        return { success: true, data: pageResponse };
      }
      const errorMessage = response.data?.message || 'Không thể lấy lịch sử giao dịch';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, error: errorMessage };
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Lỗi khi lấy lịch sử giao dịch';
      setError(errorMessage);
      setIsLoading(false);
      notify.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, [page, size]);

  const checkTokens = useCallback(async (requiredTokens: number) => {
    try {
      const response = await walletService.checkTokens(requiredTokens);
      if (response.data?.success && response.data.data !== undefined) {
        return { success: true, hasEnough: response.data.data };
      }
      return { success: false, hasEnough: false };
    } catch (error: any) {
      return { success: false, hasEnough: false };
    }
  }, []);

  const changePage = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const changeSize = useCallback((newSize: number) => {
    setSize(newSize);
    setPage(0);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    wallet,
    transactions,
    isLoading,
    error,
    total,
    page,
    size,
    totalPages,
    fetchMyWallet,
    fetchUserWallet,
    exchangePoints,
    fetchTransactionHistory,
    checkTokens,
    changePage,
    changeSize,
    clearError,
  };
};

