import type { ApiResponse } from '../types/api';
import type { DashboardSummaryResponse } from '../types/dashboard';
import { apiClient } from './api';
import { DASHBOARD, SUMMARY } from '../constants/dashboardConstant';

export const dashboardService = {
  /**
   * Lấy thông tin tổng quan dashboard
   * GET /api/dashboard/summary
   */
  getDashboardSummary: async (): Promise<DashboardSummaryResponse> => {
    const response = await apiClient.get<ApiResponse<DashboardSummaryResponse>>(
      `/${DASHBOARD}/${SUMMARY}`
    );
    
    if (response.status >= 400) {
      throw new Error(response.data?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    if (response.data?.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error('Failed to get dashboard summary');
  },
};

