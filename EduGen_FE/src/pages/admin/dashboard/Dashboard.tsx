import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../../components/common/Card';
import { DashboardTabContent } from '../../../components/dashboard/DashboardTabContent';
import { Chart } from '../../../components/dashboard/Chart';
import { useDashboard } from '../../../hooks/useDashboard';
import { useDashboardChart } from '../../../hooks/useDashboardChart';
import { 
  BookOpen, 
  HelpCircle, 
  Users, 
  TrendingUp,
  FileText,
  AlertCircle,
  BarChart3
} from 'lucide-react';

type TabType = 'overview' | 'lesson-plans' | 'questions' | 'users';

export const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const { dashboardSummary, isLoading, error } = useDashboard();
  
  // Charts cho tab "Tổng quan" - theo tháng hiện tại (no filter)
  const { 
    chartData: lessonPlansChart, 
    isLoading: isLoadingLessonPlansChart,
    error: lessonPlansChartError
  } = useDashboardChart('lesson-plans', {
    filterType: 'MONTH',
    enabled: activeTab === 'overview',
  });
  
  const { 
    chartData: questionsChart, 
    isLoading: isLoadingQuestionsChart,
    error: questionsChartError
  } = useDashboardChart('questions', {
    filterType: 'MONTH',
    enabled: activeTab === 'overview',
  });
  
  const { 
    chartData: usersChart, 
    isLoading: isLoadingUsersChart,
    error: usersChartError
  } = useDashboardChart('users', {
    filterType: 'MONTH',
    enabled: activeTab === 'overview',
  });

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('vi-VN').format(num);
  };

  const formatPercentage = (num: number): string => {
    return `${num.toFixed(1)}%`;
  };

  const stats = useMemo(() => {
    if (!dashboardSummary) {
      return [
        {
          title: 'Tổng giáo án',
          value: '0',
          icon: <BookOpen className="h-8 w-8 text-primary-600" />
        },
        {
          title: 'Câu hỏi trong ngân hàng',
          value: '0',
          icon: <HelpCircle className="h-8 w-8 text-blue-600" />
        },
        {
          title: 'Người dùng hoạt động',
          value: '0',
          icon: <Users className="h-8 w-8 text-green-600" />
        },
        {
          title: 'Tỷ lệ hoàn thành',
          value: '0%',
          icon: <TrendingUp className="h-8 w-8 text-purple-600" />
        }
      ];
    }

    return [
      {
        title: 'Tổng giáo án',
        value: formatNumber(dashboardSummary.totalLessonPlans),
        icon: <BookOpen className="h-8 w-8 text-primary-600" />
      },
      {
        title: 'Câu hỏi trong ngân hàng',
        value: formatNumber(dashboardSummary.totalQuestions),
        icon: <HelpCircle className="h-8 w-8 text-blue-600" />
      },
      {
        title: 'Người dùng hoạt động',
        value: formatNumber(dashboardSummary.activeUsers),
        icon: <Users className="h-8 w-8 text-green-600" />
      },
      {
        title: 'Tỷ lệ hoàn thành',
        value: formatPercentage(dashboardSummary.completionRate),
        icon: <TrendingUp className="h-8 w-8 text-purple-600" />
      }
    ];
  }, [dashboardSummary]);

  const quickActions = [
    {
      title: 'Quản lý giáo án',
      description: 'Xem và quản lý giáo án',
      icon: <FileText className="h-6 w-6 text-primary-600" />,
      href: '/admin/lesson-plans'
    },
    {
      title: 'Quản lý câu hỏi',
      description: 'Xem và quản lý câu hỏi',
      icon: <HelpCircle className="h-6 w-6 text-blue-600" />,
      href: '/admin/questions'
    },
    {
      title: 'Quản lý người dùng',
      description: 'Quản lý tài khoản giáo viên',
      icon: <Users className="h-6 w-6 text-purple-600" />,
      href: '/admin/accounts/teachers'
    },
    {
      title: 'Xem thống kê',
      description: 'Xem thống kê chi tiết',
      icon: <TrendingUp className="h-6 w-6 text-green-600" />,
      href: '/admin/dashboard'
    }
  ];

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Tổng quan', icon: <BarChart3 className="h-5 w-5" /> },
    { id: 'lesson-plans', label: 'Giáo án', icon: <FileText className="h-5 w-5" /> },
    { id: 'questions', label: 'Câu hỏi', icon: <HelpCircle className="h-5 w-5" /> },
    { id: 'users', label: 'Người dùng', icon: <Users className="h-5 w-5" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Tổng quan hệ thống</h1>
        <p className="mt-2 text-sm sm:text-base text-gray-600">
          Chào mừng trở lại! Đây là tổng quan về hoạt động của hệ thống EduGen.
        </p>
      </div>

      {/* Tabs Navigation */}
      <Card>
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-4" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  group inline-flex items-center px-4 py-3 border-b-2 font-medium text-sm
                  ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </Card>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {isLoading ? (
              // Loading skeleton
              Array.from({ length: 4 }).map((_, index) => (
                <Card key={index} className="relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="h-4 bg-gray-200 rounded w-24 mb-2 animate-pulse"></div>
                      <div className="h-8 bg-gray-200 rounded w-16 mb-2 animate-pulse"></div>
                    </div>
                    <div className="flex-shrink-0 ml-4">
                      <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                  </div>
                </Card>
              ))
            ) : error ? (
              // Error state
              <div className="col-span-4">
                <Card>
                  <div className="text-center py-4">
                    <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
                    <p className="text-sm text-red-600">Lỗi khi tải dữ liệu dashboard: {error}</p>
                  </div>
                </Card>
              </div>
            ) : (
              stats.map((stat, index) => (
                <Card key={index} className="relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-600 truncate">{stat.title}</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                    </div>
                    <div className="flex-shrink-0 ml-4">
                      {stat.icon}
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>

          {/* Quick Actions */}
          <Card>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-6">Thao tác nhanh</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickActions.map((action, index) => (
                <Link
                  key={index}
                  to={action.href}
                  className="flex flex-col items-center justify-center p-4 rounded-lg border border-gray-200 hover:border-primary-500 hover:bg-primary-50 transition-colors group"
                >
                  <div className="flex-shrink-0 mb-3">
                    {action.icon}
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-900 group-hover:text-primary-600">
                      {action.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{action.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          {/* Charts Section - Theo tháng hiện tại (no filter) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <Chart
                data={lessonPlansChart?.data || []}
                title="Biểu đồ giáo án (Tháng hiện tại)"
                isLoading={isLoadingLessonPlansChart}
                error={lessonPlansChartError}
                color="#3b82f6"
              />
            </Card>
            <Card>
              <Chart
                data={questionsChart?.data || []}
                title="Biểu đồ câu hỏi (Tháng hiện tại)"
                isLoading={isLoadingQuestionsChart}
                error={questionsChartError}
                color="#10b981"
              />
            </Card>
          </div>
          
          <Card>
            <Chart
              data={usersChart?.data || []}
              title="Biểu đồ người dùng (Tháng hiện tại)"
              isLoading={isLoadingUsersChart}
              error={usersChartError}
              color="#8b5cf6"
            />
          </Card>
        </>
      )}

      {activeTab === 'lesson-plans' && (
        <DashboardTabContent
          chartType="lesson-plans"
          title="Giáo án"
          showFilter={true}
          defaultFilter="MONTH"
        />
      )}

      {activeTab === 'questions' && (
        <DashboardTabContent
          chartType="questions"
          title="Câu hỏi"
          showFilter={true}
          defaultFilter="MONTH"
        />
      )}

      {activeTab === 'users' && (
        <DashboardTabContent
          chartType="users"
          title="Người dùng"
          showFilter={true}
          defaultFilter="MONTH"
        />
      )}
    </div>
  );
};