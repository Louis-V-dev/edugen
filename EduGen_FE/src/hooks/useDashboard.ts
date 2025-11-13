import { useEffect, useState, useCallback, useRef } from 'react';
import { dashboardService } from '../services/dashboardService';
import { websocketService } from '../services/websocketService';
import type { DashboardSummaryResponse } from '../types/dashboard';

export const useDashboard = () => {
  const [dashboardSummary, setDashboardSummary] = useState<DashboardSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsClientRef = useRef<any>(null);

  // Fetch data từ REST API lần đầu (giảm tải cho WebSocket)
  const fetchDashboardSummary = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const summary = await dashboardService.getDashboardSummary();
      setDashboardSummary(summary);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch dashboard summary';
      setError(errorMessage);
      console.error('Error fetching dashboard summary:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch data lần đầu bằng REST API
  useEffect(() => {
    fetchDashboardSummary();
  }, [fetchDashboardSummary]);

  // WebSocket connection cho real-time updates (sau khi đã có data từ REST API)
  useEffect(() => {
    // Chờ một chút để đảm bảo REST API đã load xong
    const timer = setTimeout(() => {
      // Connect WebSocket để nhận real-time updates
      const client = websocketService.connect(
        (message: DashboardSummaryResponse) => {
          console.log('📊 Received dashboard update via WebSocket:', message);
          // Update state khi nhận được message từ WebSocket
          setDashboardSummary(message);
        },
        (error) => {
          // Không set error nếu WebSocket fail, vì REST API đã load được data
          console.warn('⚠️ WebSocket connection failed (REST API still works):', error);
        }
      );
      
      wsClientRef.current = client;
    }, 1000);

    // Cleanup on unmount
    return () => {
      clearTimeout(timer);
      if (wsClientRef.current) {
        websocketService.disconnect();
        wsClientRef.current = null;
      }
    };
  }, []);

  return {
    dashboardSummary,
    isLoading,
    error,
    refetch: fetchDashboardSummary,
  };
};


