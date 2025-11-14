import { WALLET, ME, EXCHANGE, TRANSACTIONS, CHECK_TOKENS } from '../constants/walletConstant';
import type { UserWallet, WalletTransaction, ExchangePointsRequest, PageResponse } from '../types/wallet';
import type { ApiResponse } from '../types/api';
import { apiClient } from './api';

// Use relative paths; apiClient already has baseURL (e.g. http://localhost:8080/api)
const API_BASE = `/${WALLET}`;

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
   * STUDENT: GET /api/wallet/check-tokens?requiredTokens=10
   */
  checkTokens: async (requiredTokens: number) => {
    const response = await apiClient.get<ApiResponse<boolean>>(
      `${API_BASE}/${CHECK_TOKENS}?requiredTokens=${requiredTokens}`
    );
    return response;
  },

  /**
   * Admin/Teacher: kiểm tra token theo userId
   * GET /api/wallet/{userId}/check-tokens?requiredTokens=10
   */
  checkTokensForUser: async (userId: string, requiredTokens: number) => {
    const response = await apiClient.get<ApiResponse<boolean>>(
      `${API_BASE}/${userId}/${CHECK_TOKENS}?requiredTokens=${requiredTokens}`
    );
    return response;
  },

  /**
   * Admin: cấp token cho user
   * POST /api/wallet/admin/{userId}/grant-tokens
   */
  grantTokensForUser: async (userId: string, tokens: number, description?: string) => {
    const response = await apiClient.post<ApiResponse<UserWallet>>(
      `${API_BASE}/admin/${userId}/grant-tokens`,
      { tokens, description }
    );
    return response;
  },

  /**
   * Lấy lịch sử giao dịch của user (Admin/Teacher)
   * GET /api/wallet/{userId}/transactions?page=0&size=10
   */
  getUserTransactionHistory: async (userId: string, page: number = 0, size: number = 10) => {
    const response = await apiClient.get<ApiResponse<PageResponse<WalletTransaction>>>(
      `${API_BASE}/${userId}/transactions?page=${page}&size=${size}`
    );
    return response;
  },

  /**
   * Teacher: Mua token AI (trực tiếp, không qua VNPay)
   * POST /api/wallet/purchase-tokens
   */
  purchaseTokens: async (tokens: number, description?: string) => {
    const response = await apiClient.post<ApiResponse<UserWallet>>(
      `${API_BASE}/purchase-tokens`,
      { tokens, description }
    );
    return response;
  },

  /**
   * Teacher: Tạo đơn hàng thanh toán VNPay
   * POST /api/wallet/create-payment
   */
  createPayment: async (tokens: number, amount: number, description?: string) => {
    const response = await apiClient.post<ApiResponse<{ paymentUrl: string; orderCode: string }>>(
      `${API_BASE}/create-payment`,
      { 
        tokens, 
        amount,
        description: description || `Mua ${tokens} token AI`
      }
    );
    return response;
  },
};



