import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  AreaChart, Area, LineChart, Line, PieChart, Pie, Cell, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, Radar, ComposedChart
} from 'recharts';
import type { TooltipProps } from 'recharts';
import type { ChartDataPoint } from '../../types/dashboard';
import { AlertCircle, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface ChartProps {
  data: ChartDataPoint[];
  title: string;
  isLoading?: boolean;
  error?: string | null;
  color?: string;
  variant?: 'bar' | 'area' | 'line' | 'pie' | 'radar' | 'composed';
  colors?: string[]; // For pie charts with multiple colors
}

const CHART_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#ec4899', '#f97316', '#6366f1', '#14b8a6',
  '#a855f7', '#eab308', '#22c55e', '#3b82f6', '#f43f5e'
];

export const Chart: React.FC<ChartProps> = ({ 
  data, 
  title, 
  isLoading, 
  error,
  color = '#3b82f6',
  variant = 'bar',
  colors = CHART_COLORS
}) => {
  // Calculate statistics
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const average = data.length > 0 ? total / data.length : 0;
  const maxValue = Math.max(...data.map(d => d.value), 0);
  const minValue = Math.min(...data.map(d => d.value), 0);
  
  // Calculate trend
  const getTrend = () => {
    if (data.length < 2) return null;
    const firstHalf = data.slice(0, Math.floor(data.length / 2));
    const secondHalf = data.slice(Math.floor(data.length / 2));
    const firstAvg = firstHalf.reduce((sum, d) => sum + d.value, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, d) => sum + d.value, 0) / secondHalf.length;
    if (secondAvg > firstAvg) return 'up';
    if (secondAvg < firstAvg) return 'down';
    return 'stable';
  };

  const trend = getTrend();
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600';

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[450px] bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
        <div className="relative z-10">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mb-4"></div>
          <p className="text-sm font-medium text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[450px] bg-gradient-to-br from-red-50 to-red-100/50 rounded-2xl p-8 border-2 border-red-200">
        <div className="p-4 bg-red-100 rounded-full mb-4">
          <AlertCircle className="h-8 w-8 text-red-600" />
        </div>
        <p className="text-base font-semibold text-red-800 mb-2">Lỗi khi tải biểu đồ</p>
        <p className="text-sm text-red-600 text-center max-w-md">{error}</p>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[450px] bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-2xl p-8 border-2 border-dashed border-gray-300">
        <div className="p-4 bg-gray-100 rounded-full mb-4">
          <TrendingUp className="h-8 w-8 text-gray-400" />
        </div>
        <p className="text-base font-semibold text-gray-600 mb-1">Không có dữ liệu</p>
        <p className="text-sm text-gray-500 text-center">Chưa có dữ liệu cho biểu đồ {title}</p>
      </div>
    );
  }

  // Transform data for Recharts
  const chartData = data.map((point) => ({
    name: point.label,
    value: point.value,
  }));

  // Enhanced Custom Tooltip Component
  const CustomTooltip = ({ active, payload }: TooltipProps<number, string>) => {
    if (!active || !payload || payload.length === 0) {
      return null;
    }

    const data = payload[0];
    const value = typeof data.value === 'number' ? data.value.toLocaleString('vi-VN') : data.value;
    
    return (
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white text-sm rounded-xl px-4 py-3 shadow-2xl border border-gray-700/50 backdrop-blur-sm">
        <div className="font-bold text-base mb-1">{value}</div>
        {data.payload?.name && (
          <div className="text-xs text-gray-300 opacity-80">{data.payload.name}</div>
        )}
        <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45 border-r border-b border-gray-700/50"></div>
      </div>
    );
  };

  // Custom cursor for bar chart
  const CustomCursor = (props: any) => {
    const { x, y, width, height } = props;
    return (
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill="rgba(59, 130, 246, 0.1)"
        stroke="rgba(59, 130, 246, 0.3)"
        strokeWidth={2}
        strokeDasharray="4 4"
      />
    );
  };

  // Pie Chart variant
  if (variant === 'pie') {
    const pieData = chartData.map((item, index) => ({
      ...item,
      fill: colors[index % colors.length]
    }));

    return (
      <div className="w-full relative">
        <div className="mb-6 pb-6 border-b border-gray-200/60">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
                {title}
              </h3>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-gray-600 font-medium">Tổng: <span className="font-bold text-gray-900">{total.toLocaleString('vi-VN')}</span></span>
                <span className="text-gray-600 font-medium">Mục: <span className="font-bold text-gray-900">{data.length}</span></span>
              </div>
            </div>
          </div>
        </div>
        
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={120}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              formatter={(value: string) => <span className="text-sm font-medium">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Radar Chart variant
  if (variant === 'radar') {
    const radarData = chartData.map(item => ({
      ...item,
      fullMark: maxValue * 1.2
    }));

    return (
      <div className="w-full relative">
        <div className="mb-6 pb-6 border-b border-gray-200/60">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
                {title}
              </h3>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-gray-600 font-medium">Tổng: <span className="font-bold text-gray-900">{total.toLocaleString('vi-VN')}</span></span>
                <span className="text-gray-600 font-medium">Max: <span className="font-bold text-gray-900">{maxValue.toLocaleString('vi-VN')}</span></span>
              </div>
            </div>
          </div>
        </div>
        
        <ResponsiveContainer width="100%" height={420}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#e5e7eb" strokeOpacity={0.5} />
            <PolarAngleAxis 
              dataKey="name" 
              tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 500 }}
            />
            <PolarRadiusAxis 
              angle={90} 
              domain={[0, maxValue * 1.2]}
              tick={{ fontSize: 10, fill: '#9ca3af' }}
            />
            <Radar
              name={title}
              dataKey="value"
              stroke={color}
              fill={color}
              fillOpacity={0.4}
              strokeWidth={2}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Composed Chart (Bar + Line) variant
  if (variant === 'composed') {
    return (
      <div className="w-full relative">
        <div className="mb-6 pb-6 border-b border-gray-200/60">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
                {title}
              </h3>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-gray-600 font-medium">Tổng: <span className="font-bold text-gray-900">{total.toLocaleString('vi-VN')}</span></span>
                <span className="text-gray-600 font-medium">TB: <span className="font-bold text-gray-900">{Math.round(average).toLocaleString('vi-VN')}</span></span>
                {trend && (
                  <span className={`flex items-center gap-1 font-medium ${trendColor}`}>
                    <TrendIcon className="h-4 w-4" />
                    {trend === 'up' ? 'Tăng' : trend === 'down' ? 'Giảm' : 'Ổn định'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <ResponsiveContainer width="100%" height={420}>
          <ComposedChart
            data={chartData}
            margin={{
              top: 20,
              right: 30,
              left: 0,
              bottom: 60,
            }}
          >
            <defs>
              <linearGradient id={`composed-bar-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={1}/>
                <stop offset="100%" stopColor={color} stopOpacity={0.7}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} strokeOpacity={0.6} />
            <XAxis 
              dataKey="name" 
              angle={-45}
              textAnchor="end"
              height={80}
              tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 500 }}
              axisLine={{ stroke: '#e5e7eb', strokeWidth: 1.5 }}
              tickLine={false}
            />
            <YAxis 
              yAxisId="left"
              tick={{ fontSize: 12, fill: '#6b7280', fontWeight: 500 }}
              domain={[0, maxValue * 1.25]}
              axisLine={false}
              tickLine={false}
              width={60}
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 12, fill: '#9ca3af', fontWeight: 500 }}
              domain={[0, maxValue * 1.25]}
              axisLine={false}
              tickLine={false}
              width={60}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar 
              yAxisId="left"
              dataKey="value" 
              fill={`url(#composed-bar-${color.replace('#', '')})`}
              radius={[8, 8, 0, 0]}
              name="Giá trị"
            />
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="value" 
              stroke="#f59e0b"
              strokeWidth={3}
              dot={{ fill: '#f59e0b', r: 4, strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6, stroke: '#f59e0b', strokeWidth: 2, fill: '#fff' }}
              name="Xu hướng"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Area chart for time series data
  if (variant === 'area') {
    return (
      <div className="w-full relative">
        <div className="mb-6 pb-6 border-b border-gray-200/60">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
                {title}
              </h3>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-gray-600 font-medium">Tổng: <span className="font-bold text-gray-900">{total.toLocaleString('vi-VN')}</span></span>
                <span className="text-gray-600 font-medium">TB: <span className="font-bold text-gray-900">{Math.round(average).toLocaleString('vi-VN')}</span></span>
                {trend && (
                  <span className={`flex items-center gap-1 font-medium ${trendColor}`}>
                    <TrendIcon className="h-4 w-4" />
                    {trend === 'up' ? 'Tăng' : trend === 'down' ? 'Giảm' : 'Ổn định'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <ResponsiveContainer width="100%" height={380}>
          <AreaChart
            data={chartData}
            margin={{
              top: 10,
              right: 30,
              left: 0,
              bottom: 40,
            }}
          >
            <defs>
              <linearGradient id={`area-gradient-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.4}/>
                <stop offset="50%" stopColor={color} stopOpacity={0.2}/>
                <stop offset="100%" stopColor={color} stopOpacity={0.05}/>
              </linearGradient>
              <linearGradient id={`stroke-gradient-${color.replace('#', '')}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={color} stopOpacity={1}/>
                <stop offset="100%" stopColor={color} stopOpacity={0.8}/>
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#e5e7eb" 
              vertical={false}
              strokeOpacity={0.5}
            />
            <XAxis 
              dataKey="name" 
              angle={-45}
              textAnchor="end"
              height={80}
              tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 500 }}
              axisLine={{ stroke: '#e5e7eb', strokeWidth: 1 }}
              tickLine={false}
            />
            <YAxis 
              tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 500 }}
              domain={[0, maxValue * 1.15]}
              axisLine={false}
              tickLine={false}
              width={50}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: color, strokeWidth: 2, strokeDasharray: '5 5' }} />
            <Area 
              type="monotone"
              dataKey="value" 
              stroke={`url(#stroke-gradient-${color.replace('#', '')})`}
              strokeWidth={3}
              fill={`url(#area-gradient-${color.replace('#', '')})`}
              name={title}
              dot={{ fill: color, r: 4, strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6, stroke: color, strokeWidth: 2, fill: '#fff' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Line chart variant
  if (variant === 'line') {
    return (
      <div className="w-full relative">
        <div className="mb-6 pb-6 border-b border-gray-200/60">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
                {title}
              </h3>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-gray-600 font-medium">Tổng: <span className="font-bold text-gray-900">{total.toLocaleString('vi-VN')}</span></span>
                <span className="text-gray-600 font-medium">Max: <span className="font-bold text-gray-900">{maxValue.toLocaleString('vi-VN')}</span></span>
                <span className="text-gray-600 font-medium">Min: <span className="font-bold text-gray-900">{minValue.toLocaleString('vi-VN')}</span></span>
              </div>
            </div>
          </div>
        </div>
        
        <ResponsiveContainer width="100%" height={380}>
          <LineChart
            data={chartData}
            margin={{
              top: 10,
              right: 30,
              left: 0,
              bottom: 40,
            }}
          >
            <defs>
              <linearGradient id={`line-gradient-${color.replace('#', '')}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={color} stopOpacity={1}/>
                <stop offset="100%" stopColor={color} stopOpacity={0.8}/>
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#e5e7eb" 
              vertical={false}
              strokeOpacity={0.5}
            />
            <XAxis 
              dataKey="name" 
              angle={-45}
              textAnchor="end"
              height={80}
              tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 500 }}
              axisLine={{ stroke: '#e5e7eb', strokeWidth: 1 }}
              tickLine={false}
            />
            <YAxis 
              tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 500 }}
              domain={[0, maxValue * 1.15]}
              axisLine={false}
              tickLine={false}
              width={50}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line 
              type="monotone"
              dataKey="value" 
              stroke={`url(#line-gradient-${color.replace('#', '')})`}
              strokeWidth={3}
              dot={{ fill: color, r: 5, strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 7, stroke: color, strokeWidth: 3, fill: '#fff' }}
              name={title}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Bar chart (default) - Enhanced with gradients and better styling
  const isSingleDataPoint = data.length === 1;
  const isFewDataPoints = data.length <= 3;
  
  return (
    <div className="w-full relative">
      <div className="mb-6 pb-6 border-b border-gray-200/60">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
              {title}
            </h3>
            <div className="flex items-center gap-4 text-sm flex-wrap">
              <span className="text-gray-600 font-medium">Tổng: <span className="font-bold text-gray-900">{total.toLocaleString('vi-VN')}</span></span>
              <span className="text-gray-600 font-medium">TB: <span className="font-bold text-gray-900">{Math.round(average).toLocaleString('vi-VN')}</span></span>
              <span className="text-gray-600 font-medium">Cao nhất: <span className="font-bold text-gray-900">{maxValue.toLocaleString('vi-VN')}</span></span>
              {trend && (
                <span className={`flex items-center gap-1 font-medium ${trendColor}`}>
                  <TrendIcon className="h-4 w-4" />
                  {trend === 'up' ? 'Xu hướng tăng' : trend === 'down' ? 'Xu hướng giảm' : 'Ổn định'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-2">
        <ResponsiveContainer width="100%" height={420}>
          <BarChart
            data={chartData}
            margin={{
              top: 20,
              right: 20,
              left: 0,
              bottom: isFewDataPoints ? 30 : 60,
            }}
            barCategoryGap={isSingleDataPoint ? '30%' : isFewDataPoints ? '40%' : '20%'}
          >
            <defs>
              <linearGradient id={`bar-gradient-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={1}/>
                <stop offset="100%" stopColor={color} stopOpacity={0.7}/>
              </linearGradient>
              <filter id={`shadow-${color.replace('#', '')}`}>
                <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor={color} floodOpacity="0.3"/>
              </filter>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#f3f4f6" 
              vertical={false}
              horizontal={true}
              strokeOpacity={0.6}
            />
            <XAxis 
              dataKey="name" 
              angle={data.length > 5 ? -45 : 0}
              textAnchor={data.length > 5 ? 'end' : 'middle'}
              height={data.length > 5 ? 80 : 40}
              tick={{ 
                fontSize: 12, 
                fill: '#4b5563', 
                fontWeight: 600,
                fontFamily: 'system-ui'
              }}
              axisLine={{ stroke: '#e5e7eb', strokeWidth: 1.5 }}
              tickLine={false}
            />
            <YAxis 
              tick={{ 
                fontSize: 12, 
                fill: '#6b7280',
                fontWeight: 500,
                fontFamily: 'system-ui'
              }}
              domain={[0, maxValue > 0 ? maxValue * 1.25 : 'auto']}
              axisLine={false}
              tickLine={false}
              width={60}
            />
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={<CustomCursor />}
              allowEscapeViewBox={{ x: false, y: false }}
            />
            <Bar 
              dataKey="value" 
              fill={`url(#bar-gradient-${color.replace('#', '')})`}
              radius={[8, 8, 0, 0]}
              name={title}
              filter={`url(#shadow-${color.replace('#', '')})`}
              label={{
                position: 'top',
                formatter: (value: number) => value.toLocaleString('vi-VN'),
                style: {
                  fill: '#374151',
                  fontSize: '11px',
                  fontWeight: 700,
                  fontFamily: 'system-ui',
                  textShadow: '0 1px 2px rgba(255,255,255,0.8)'
                },
                offset: 8
              }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
