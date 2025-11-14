import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Chart } from './Chart';
import { useDashboardChart } from '../../hooks/useDashboardChart';
import type { ChartFilterType } from '../../types/dashboard';

import type { ChartType } from '../../hooks/useDashboardChart';

interface DashboardTabContentProps {
  chartType: ChartType;
  title: string;
  showFilter?: boolean;
  defaultFilter?: ChartFilterType;
  chartVariant?: 'bar' | 'area';
}

export const DashboardTabContent: React.FC<DashboardTabContentProps> = ({
  chartType,
  title,
  showFilter = true,
  defaultFilter = 'MONTH',
  chartVariant = 'bar',
}) => {
  const [filterType, setFilterType] = useState<ChartFilterType>(defaultFilter);
  const { chartData, isLoading, error } = useDashboardChart(chartType, {
    filterType,
    enabled: true,
  });

  const filterOptions: { value: ChartFilterType; label: string }[] = [
    { value: 'DATE', label: 'Theo ngày' },
    { value: 'WEEK', label: 'Theo tuần' },
    { value: 'MONTH', label: 'Theo tháng' },
    { value: 'YEAR', label: 'Theo năm' },
  ];

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900">{title}</h2>
        {showFilter && (
          <div className="flex gap-2">
            {filterOptions.map((option) => (
              <Button
                key={option.value}
                variant={filterType === option.value ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setFilterType(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        )}
      </div>
      
      <Chart
        data={chartData?.data || []}
        title={`Biểu đồ ${title}`}
        isLoading={isLoading}
        error={error}
        variant={chartVariant}
        color="#3b82f6"
      />
      
    </Card>
  );
};

