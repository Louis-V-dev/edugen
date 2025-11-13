import { useEffect, useState, useCallback } from 'react';
import { dashboardService } from '../services/dashboardService';
import type { TimeSeriesChartResponse, ChartFilterType } from '../types/dashboard';

interface UseDashboardChartOptions {
  filterType?: ChartFilterType;
  startDate?: string;
  endDate?: string;
  enabled?: boolean;
}

export const useDashboardChart = (
  chartType: 'lesson-plans' | 'questions' | 'users',
  options: UseDashboardChartOptions = {}
) => {
  const { filterType = 'MONTH', startDate, endDate, enabled = true } = options;
  const [chartData, setChartData] = useState<TimeSeriesChartResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchChartData = useCallback(async () => {
    if (!enabled) return;

    setIsLoading(true);
    setError(null);
    try {
      let data: TimeSeriesChartResponse;
      
      switch (chartType) {
        case 'lesson-plans':
          data = await dashboardService.getLessonPlansChart(filterType, startDate, endDate);
          break;
        case 'questions':
          data = await dashboardService.getQuestionsChart(filterType, startDate, endDate);
          break;
        case 'users':
          data = await dashboardService.getUsersChart(filterType, startDate, endDate);
          break;
        default:
          throw new Error('Invalid chart type');
      }
      
      setChartData(data);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch chart data';
      setError(errorMessage);
      console.error('Error fetching chart data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [chartType, filterType, startDate, endDate, enabled]);

  useEffect(() => {
    fetchChartData();
  }, [fetchChartData]);

  return {
    chartData,
    isLoading,
    error,
    refetch: fetchChartData,
  };
};

