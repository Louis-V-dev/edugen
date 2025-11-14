import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Chart } from './Chart';
import { useDashboardChart } from '../../hooks/useDashboardChart';
import type { ChartFilterType } from '../../types/dashboard';
import type { ChartType } from '../../hooks/useDashboardChart';
import { Calendar, Filter } from 'lucide-react';

interface DashboardTabContentProps {
  chartType: ChartType;
  title: string;
  showFilter?: boolean;
  defaultFilter?: ChartFilterType;
  chartVariant?: 'bar' | 'area' | 'line' | 'pie' | 'radar' | 'composed';
  color?: string;
  colors?: string[];
}

export const DashboardTabContent: React.FC<DashboardTabContentProps> = ({
  chartType,
  title,
  showFilter = true,
  defaultFilter = 'MONTH',
  chartVariant = 'bar',
  color = '#3b82f6',
  colors,
}) => {
  const [filterType, setFilterType] = useState<ChartFilterType>(defaultFilter);
  const { chartData, isLoading, error } = useDashboardChart(chartType, {
    filterType,
    enabled: true,
  });

  const filterOptions: { value: ChartFilterType; label: string; icon: React.ReactNode }[] = [
    { value: 'DATE', label: 'Theo ngày', icon: <Calendar className="h-4 w-4" /> },
    { value: 'WEEK', label: 'Theo tuần', icon: <Calendar className="h-4 w-4" /> },
    { value: 'MONTH', label: 'Theo tháng', icon: <Calendar className="h-4 w-4" /> },
    { value: 'YEAR', label: 'Theo năm', icon: <Calendar className="h-4 w-4" /> },
  ];

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
      {/* Enhanced Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-6 border-b border-gray-200/60">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg shadow-lg">
            <Filter className="h-5 w-5 text-white" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            {title}
          </h2>
        </div>
        
        {showFilter && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mr-2">
              Lọc:
            </span>
            {filterOptions.map((option) => {
              const isActive = filterType === option.value;
              return (
                <button
                  key={option.value}
                  onClick={() => setFilterType(option.value)}
                  className={`
                    group relative inline-flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm
                    transition-all duration-300 transform hover:scale-105
                    ${
                      isActive
                        ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/30'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
                    }
                  `}
                >
                  <span className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                    {option.icon}
                  </span>
                  <span>{option.label}</span>
                  {isActive && (
                    <div className="absolute inset-0 bg-white/20 rounded-xl animate-pulse"></div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
      
      {/* Chart */}
      <div className="mt-2">
        <Chart
          data={chartData?.data || []}
          title={title}
          isLoading={isLoading}
          error={error}
          variant={chartVariant}
          color={color}
          colors={colors}
        />
      </div>
      
      {/* Footer Stats */}
      {chartData && chartData.data && chartData.data.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200/60">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-6">
              <div>
                <span className="text-gray-600 font-medium">Tổng số liệu: </span>
                <span className="font-bold text-gray-900">{chartData.total.toLocaleString('vi-VN')}</span>
              </div>
              <div>
                <span className="text-gray-600 font-medium">Khoảng thời gian: </span>
                <span className="font-bold text-gray-900">
                  {filterOptions.find(opt => opt.value === filterType)?.label || filterType}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};
