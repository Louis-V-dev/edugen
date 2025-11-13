import React, { useMemo } from 'react';
import { Card } from '../../../components/common/Card';
import { 
  BookOpen, 
  HelpCircle, 
  Users, 
  TrendingUp,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useDashboard } from '../../../hooks/useDashboard';

export const Dashboard: React.FC = () => {
  const { dashboardSummary, isLoading, error } = useDashboard();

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

  const recentActivities = [
    {
      id: 1,
      type: 'lesson_plan',
      title: 'Giáo án mới: "Truyện Kiều - Nguyễn Du"',
      user: 'Cô Nguyễn Thị Lan',
      time: '2 giờ trước',
      status: 'completed'
    },
    {
      id: 2,
      type: 'question',
      title: 'Thêm 50 câu hỏi mới cho chủ đề "Thơ ca"',
      user: 'Thầy Trần Văn Minh',
      time: '4 giờ trước',
      status: 'completed'
    },
    {
      id: 3,
      type: 'user',
      title: 'Người dùng mới đăng ký',
      user: 'Cô Phạm Thị Hoa',
      time: '6 giờ trước',
      status: 'pending'
    },
    {
      id: 4,
      type: 'report',
      title: 'Báo cáo thống kê tháng 10',
      user: 'Hệ thống',
      time: '1 ngày trước',
      status: 'completed'
    }
  ];

  const quickActions = [
    {
      title: 'Tạo giáo án mới',
      description: 'Tạo giáo án cho bài học mới',
      icon: <FileText className="h-6 w-6 text-primary-600" />,
      href: '/admin/lesson-plans/create'
    },
    {
      title: 'Thêm câu hỏi',
      description: 'Thêm câu hỏi vào ngân hàng',
      icon: <HelpCircle className="h-6 w-6 text-blue-600" />,
      href: '/admin/questions/create'
    },
    {
      title: 'Xem báo cáo',
      description: 'Xem báo cáo thống kê',
      icon: <TrendingUp className="h-6 w-6 text-green-600" />,
      href: '/admin/reports'
    },
    {
      title: 'Quản lý người dùng',
      description: 'Quản lý tài khoản người dùng',
      icon: <Users className="h-6 w-6 text-purple-600" />,
      href: '/admin/users'
    }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'lesson_plan':
        return <BookOpen className="h-5 w-5 text-primary-600" />;
      case 'question':
        return <HelpCircle className="h-5 w-5 text-blue-600" />;
      case 'user':
        return <Users className="h-5 w-5 text-green-600" />;
      case 'report':
        return <TrendingUp className="h-5 w-5 text-purple-600" />;
      default:
        return <FileText className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Tổng quan hệ thống</h1>
        <p className="mt-2 text-sm sm:text-base text-gray-600">
          Chào mừng trở lại! Đây là tổng quan về hoạt động của hệ thống EduGen.
        </p>
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities */}
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Hoạt động gần đây</h2>
              <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                Xem tất cả
              </button>
            </div>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex-shrink-0 mt-1">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 line-clamp-2">{activity.title}</p>
                    <p className="text-sm text-gray-500 truncate">bởi {activity.user}</p>
                    <p className="text-xs text-gray-400">{activity.time}</p>
                  </div>
                  <div className="flex-shrink-0">
                    {getStatusIcon(activity.status)}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <Card>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-6">Thao tác nhanh</h2>
            <div className="space-y-3">
              {quickActions.map((action, index) => (
                <a
                  key={index}
                  href={action.href}
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                >
                  <div className="flex-shrink-0">
                    {action.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 group-hover:text-primary-600 truncate">
                      {action.title}
                    </p>
                    <p className="text-xs text-gray-500 line-clamp-2">{action.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* System Status */}
      <Card>
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-6">Trạng thái hệ thống</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-base sm:text-lg font-medium text-gray-900">Hệ thống hoạt động bình thường</h3>
            <p className="text-sm text-gray-500 mt-1">Tất cả dịch vụ đang hoạt động ổn định</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-base sm:text-lg font-medium text-gray-900">Thời gian phản hồi</h3>
            <p className="text-sm text-gray-500 mt-1">Trung bình 120ms</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-base sm:text-lg font-medium text-gray-900">Hiệu suất</h3>
            <p className="text-sm text-gray-500 mt-1">99.9% uptime trong 30 ngày qua</p>
          </div>
        </div>
      </Card>
    </div>
  );
};