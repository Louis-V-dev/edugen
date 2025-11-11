import { API_BASE_URL } from '../constants/apiConstants';
import { WALLET, ME, EXCHANGE, TRANSACTIONS, CHECK_TOKENS } from '../constants/walletConstant';
import type { UserWallet, WalletTransaction, ExchangePointsRequest, PageResponse } from '../types/wallet';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

const API_BASE = `${API_BASE_URL}/${WALLET}`;

export const walletService = {
  /**
   * Lấy thông tin wallet của user hiện tại
   * GET /api/wallet/me
   */
  getMyWallet: async () => {
    const response = await apiClient.get<ApiResponse<UserWallet>>(`${API_BASE}/${ME}`);
    return response;
  },

  /**
   * Lấy thông tin wallet của user (Admin/Teacher)
   * GET /api/wallet/{userId}
   */
  getUserWallet: async (userId: string) => {
    const response = await apiClient.get<ApiResponse<UserWallet>>(`${API_BASE}/${userId}`);
    return response;
  },

  /**
   * Đổi điểm lấy token AI
   * POST /api/wallet/exchange
   */
  exchangePoints: async (request: ExchangePointsRequest) => {
    const response = await apiClient.post<ApiResponse<UserWallet>>(`${API_BASE}/${EXCHANGE}`, request);
    return response;
  },

  /**
   * Lấy lịch sử giao dịch (có phân trang)
   * GET /api/wallet/me/transactions?page=0&size=10
   */
  getTransactionHistory: async (page: number = 0, size: number = 10) => {
    const response = await apiClient.get<ApiResponse<PageResponse<WalletTransaction>>>(
      `${API_BASE}/${ME}/${TRANSACTIONS}?page=${page}&size=${size}`
    );
    return response;
  },

  /**
   * Kiểm tra có đủ token không
   * GET /api/wallet/check-tokens?requiredTokens=10
   */
  checkTokens: async (requiredTokens: number) => {
    const response = await apiClient.get<ApiResponse<boolean>>(
      `${API_BASE}/${CHECK_TOKENS}?requiredTokens=${requiredTokens}`
    );
    return response;
  },
};



