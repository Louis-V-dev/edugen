import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import type { TooltipProps } from 'recharts';
import type { ChartDataPoint } from '../../types/dashboard';
import { AlertCircle } from 'lucide-react';

interface ChartProps {
  data: ChartDataPoint[];
  title: string;
  isLoading?: boolean;
  error?: string | null;
  color?: string;
  variant?: 'bar' | 'area';
}

export const Chart: React.FC<ChartProps> = ({ 
  data, 
  title, 
  isLoading, 
  error,
  color = '#3b82f6', // primary-500
  variant = 'bar' // bar or area
}) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px] bg-gray-50 rounded-lg">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] bg-red-50 text-red-700 rounded-lg p-4">
        <AlertCircle className="h-6 w-6 mb-2" />
        <p className="text-sm text-center">Lỗi khi tải biểu đồ {title}: {error}</p>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px] bg-gray-50 text-gray-500 rounded-lg">
        <p className="text-sm">Không có dữ liệu cho biểu đồ {title}</p>
      </div>
    );
  }

  // Transform data for Recharts
  const chartData = data.map((point) => ({
    name: point.label,
    value: point.value,
  }));

  const maxValue = Math.max(...data.map(d => d.value), 0);

  // Custom Tooltip Component - Simple and clean
  const CustomTooltip = ({ active, payload }: TooltipProps<number, string>) => {
    if (!active || !payload || payload.length === 0) {
      return null;
    }

    const data = payload[0];
    const value = typeof data.value === 'number' ? data.value.toLocaleString('vi-VN') : data.value;
    
    return (
      <div className="bg-gray-900 text-white text-xs rounded-md px-2.5 py-1.5 shadow-xl border-0">
        <div className="font-semibold">{value}</div>
      </div>
    );
  };

  // Area chart for time series data (better for trends)
  if (variant === 'area') {
    return (
      <div className="w-full">
        <div className="mb-6 pb-4 border-b border-gray-100">
          <h3 className="text-xl font-bold text-gray-900">{title}</h3>
        </div>
        
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart
            data={chartData}
            margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 60,
            }}
          >
            <defs>
              <linearGradient id={`gradient-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.8}/>
                <stop offset="95%" stopColor={color} stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="name" 
              angle={-45}
              textAnchor="end"
              height={80}
              tick={{ fontSize: 12, fill: '#6b7280' }}
            />
            <YAxis 
              tick={{ fontSize: 12, fill: '#6b7280' }}
              domain={[0, maxValue * 1.1]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              formatter={() => title}
              wrapperStyle={{ paddingTop: '20px' }}
            />
            <Area 
              type="monotone"
              dataKey="value" 
              stroke={color}
              strokeWidth={2}
              fill={`url(#gradient-${color.replace('#', '')})`}
              name={title}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Bar chart (default) - better for comparing discrete values
  // Tối ưu hiển thị cho ít data points
  const isSingleDataPoint = data.length === 1;
  const isFewDataPoints = data.length <= 3;
  
  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6 pb-4 border-b border-gray-100">
        <h3 className="text-xl font-bold text-gray-900">{title}</h3>
      </div>
      
      {/* Chart */}
      <div className="mt-4">
        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            data={chartData}
            margin={{
              top: 30,
              right: 20,
              left: 10,
              bottom: isFewDataPoints ? 20 : 50,
            }}
            barCategoryGap={isSingleDataPoint ? '25%' : isFewDataPoints ? '35%' : '15%'}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#f3f4f6" 
              vertical={false}
              horizontal={true}
            />
            <XAxis 
              dataKey="name" 
              angle={data.length > 5 ? -45 : 0}
              textAnchor={data.length > 5 ? 'end' : 'middle'}
              height={data.length > 5 ? 80 : 30}
              tick={{ 
                fontSize: 13, 
                fill: '#4b5563', 
                fontWeight: 500,
                fontFamily: 'system-ui'
              }}
              axisLine={{ stroke: '#e5e7eb', strokeWidth: 1 }}
              tickLine={false}
            />
            <YAxis 
              tick={{ 
                fontSize: 12, 
                fill: '#6b7280',
                fontFamily: 'system-ui'
              }}
              domain={[0, maxValue > 0 ? maxValue * 1.2 : 'auto']}
              axisLine={false}
              tickLine={false}
              width={60}
            />
            {data.length > 1 && (
              <Tooltip 
                content={<CustomTooltip />}
                cursor={false}
                allowEscapeViewBox={{ x: false, y: false }}
                offset={10}
              />
            )}
            <Bar 
              dataKey="value" 
              fill={color}
              radius={[6, 6, 0, 0]}
              name={title}
              label={{
                position: 'top',
                formatter: (value: number) => value.toLocaleString('vi-VN'),
                style: {
                  fill: '#374151',
                  fontSize: '12px',
                  fontWeight: 600,
                  fontFamily: 'system-ui'
                },
              }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

