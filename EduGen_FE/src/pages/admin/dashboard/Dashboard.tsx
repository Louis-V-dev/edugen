import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../../components/common/Card';
import { DashboardTabContent } from '../../../components/dashboard/DashboardTabContent';
import { Chart } from '../../../components/dashboard/Chart';
import { useDashboard } from '../../../hooks/useDashboard';
import { useDashboardChart } from '../../../hooks/useDashboardChart';
import type { ChartType } from '../../../hooks/useDashboardChart';
import { 
  BookOpen, 
  HelpCircle, 
  Users, 
  TrendingUp,
  FileText,
  AlertCircle,
  BarChart3,
  GraduationCap,
  FolderOpen,
  School,
  BookMarked,
  Layers,
  Grid3x3,
  Eye,
  ClipboardList,
  BookText,
  User,
  UserCheck,
  Wallet,
  Target,
  MessageSquare
} from 'lucide-react';

type TabType = 'overview' | 'content' | 'users' | 'assessments';

interface StatCard {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}

export const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const { dashboardSummary, isLoading, error } = useDashboard();
  
  // Charts for overview tab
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
    chartData: accountsChart, 
    isLoading: isLoadingAccountsChart,
    error: accountsChartError
  } = useDashboardChart('accounts', {
    filterType: 'MONTH',
    enabled: activeTab === 'overview',
  });

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('vi-VN').format(num);
  };

  const formatPercentage = (num: number): string => {
    return `${num.toFixed(1)}%`;
  };

  // Group stats by category
  const contentStats = useMemo<StatCard[]>(() => {
    if (!dashboardSummary) {
      return Array(10).fill(null).map(() => ({
        title: '...',
        value: '0',
        icon: <BookOpen className="h-6 w-6" />,
        color: 'text-gray-400'
      }));
    }

    return [
      {
        title: 'Khối lớp',
        value: formatNumber(dashboardSummary.totalGrades),
        icon: <GraduationCap className="h-6 w-6 text-blue-600" />,
        color: 'text-blue-600'
      },
      {
        title: 'Chủ đề',
        value: formatNumber(dashboardSummary.totalTopics),
        icon: <FolderOpen className="h-6 w-6 text-purple-600" />,
        color: 'text-purple-600'
      },
      {
        title: 'Khung chương trình',
        value: formatNumber(dashboardSummary.totalCurriculums),
        icon: <BookMarked className="h-6 w-6 text-indigo-600" />,
        color: 'text-indigo-600'
      },
      {
        title: 'Giáo án',
        value: formatNumber(dashboardSummary.totalLessonPlans),
        icon: <BookOpen className="h-6 w-6 text-primary-600" />,
        color: 'text-primary-600'
      },
      {
        title: 'Bài học',
        value: formatNumber(dashboardSummary.totalLessons),
        icon: <BookText className="h-6 w-6 text-teal-600" />,
        color: 'text-teal-600'
      },
      {
        title: 'Câu hỏi',
        value: formatNumber(dashboardSummary.totalQuestions),
        icon: <HelpCircle className="h-6 w-6 text-cyan-600" />,
        color: 'text-cyan-600'
      },
      {
        title: 'Đoạn văn',
        value: formatNumber(dashboardSummary.totalPassages),
        icon: <FileText className="h-6 w-6 text-amber-600" />,
        color: 'text-amber-600'
      },
      {
        title: 'Mức độ',
        value: formatNumber(dashboardSummary.totalLevels),
        icon: <Layers className="h-6 w-6 text-green-600" />,
        color: 'text-green-600'
      },
      {
        title: 'Ma trận',
        value: formatNumber(dashboardSummary.totalMatrices),
        icon: <Grid3x3 className="h-6 w-6 text-red-600" />,
        color: 'text-red-600'
      },
      {
        title: 'Chi tiết ma trận',
        value: formatNumber(dashboardSummary.totalMatrixDetails),
        icon: <Eye className="h-6 w-6 text-pink-600" />,
        color: 'text-pink-600'
      },
    ];
  }, [dashboardSummary]);

  const userStats = useMemo<StatCard[]>(() => {
    if (!dashboardSummary) {
      return Array(3).fill(null).map(() => ({
        title: '...',
        value: '0',
        icon: <Users className="h-6 w-6" />,
        color: 'text-gray-400'
      }));
    }

    return [
      {
        title: 'Tổng người dùng',
        value: formatNumber(dashboardSummary.activeUsers),
        icon: <Users className="h-6 w-6 text-green-600" />,
        color: 'text-green-600'
      },
      {
        title: 'Giáo viên',
        value: formatNumber(dashboardSummary.totalTeachers),
        icon: <UserCheck className="h-6 w-6 text-blue-600" />,
        color: 'text-blue-600'
      },
      {
        title: 'Học sinh',
        value: formatNumber(dashboardSummary.totalStudents),
        icon: <User className="h-6 w-6 text-purple-600" />,
        color: 'text-purple-600'
      },
    ];
  }, [dashboardSummary]);

  const assessmentStats = useMemo<StatCard[]>(() => {
    if (!dashboardSummary) {
      return Array(5).fill(null).map(() => ({
        title: '...',
        value: '0',
        icon: <ClipboardList className="h-6 w-6" />,
        color: 'text-gray-400'
      }));
    }

    return [
      {
        title: 'Lớp học',
        value: formatNumber(dashboardSummary.totalClassrooms),
        icon: <School className="h-6 w-6 text-blue-600" />,
        color: 'text-blue-600'
      },
      {
        title: 'Đề thi',
        value: formatNumber(dashboardSummary.totalExams),
        icon: <ClipboardList className="h-6 w-6 text-orange-600" />,
        color: 'text-orange-600'
      },
      {
        title: 'Lần làm bài',
        value: formatNumber(dashboardSummary.totalExamAttempts),
        icon: <Target className="h-6 w-6 text-red-600" />,
        color: 'text-red-600'
      },
      {
        title: 'Câu trả lời',
        value: formatNumber(dashboardSummary.totalStudentAnswers),
        icon: <MessageSquare className="h-6 w-6 text-teal-600" />,
        color: 'text-teal-600'
      },
      {
        title: 'Giao dịch ví',
        value: formatNumber(dashboardSummary.totalWalletTransactions),
        icon: <Wallet className="h-6 w-6 text-yellow-600" />,
        color: 'text-yellow-600'
      },
    ];
  }, [dashboardSummary]);

  const overviewStats = useMemo<StatCard[]>(() => {
    if (!dashboardSummary) {
      return [
        { title: 'Giáo án', value: '0', icon: <BookOpen className="h-8 w-8 text-primary-600" />, color: 'text-primary-600' },
        { title: 'Câu hỏi', value: '0', icon: <HelpCircle className="h-8 w-8 text-blue-600" />, color: 'text-blue-600' },
        { title: 'Người dùng', value: '0', icon: <Users className="h-8 w-8 text-green-600" />, color: 'text-green-600' },
        { title: 'Tỷ lệ hoàn thành', value: '0%', icon: <TrendingUp className="h-8 w-8 text-purple-600" />, color: 'text-purple-600' },
      ];
    }

    return [
      {
        title: 'Giáo án',
        value: formatNumber(dashboardSummary.totalLessonPlans),
        icon: <BookOpen className="h-8 w-8 text-primary-600" />,
        color: 'text-primary-600'
      },
      {
        title: 'Câu hỏi',
        value: formatNumber(dashboardSummary.totalQuestions),
        icon: <HelpCircle className="h-8 w-8 text-blue-600" />,
        color: 'text-blue-600'
      },
      {
        title: 'Người dùng',
        value: formatNumber(dashboardSummary.activeUsers),
        icon: <Users className="h-8 w-8 text-green-600" />,
        color: 'text-green-600'
      },
      {
        title: 'Tỷ lệ hoàn thành',
        value: formatPercentage(dashboardSummary.completionRate),
        icon: <TrendingUp className="h-8 w-8 text-purple-600" />,
        color: 'text-purple-600'
      },
    ];
  }, [dashboardSummary]);

  const quickActions = [
    { title: 'Khối lớp', icon: <GraduationCap className="h-6 w-6" />, href: '/admin/grades', color: 'text-blue-600' },
    { title: 'Chủ đề', icon: <FolderOpen className="h-6 w-6" />, href: '/admin/topics', color: 'text-purple-600' },
    { title: 'Lớp học', icon: <School className="h-6 w-6" />, href: '/admin/classrooms', color: 'text-green-600' },
    { title: 'Khung chương trình', icon: <BookMarked className="h-6 w-6" />, href: '/admin/curriculum', color: 'text-indigo-600' },
    { title: 'Mức độ', icon: <Layers className="h-6 w-6" />, href: '/admin/levels', color: 'text-teal-600' },
    { title: 'Ma trận', icon: <Grid3x3 className="h-6 w-6" />, href: '/admin/matrices', color: 'text-red-600' },
    { title: 'Đề thi', icon: <ClipboardList className="h-6 w-6" />, href: '/admin/exams', color: 'text-orange-600' },
    { title: 'Giáo án', icon: <BookOpen className="h-6 w-6" />, href: '/admin/lesson-plans', color: 'text-primary-600' },
    { title: 'Câu hỏi', icon: <HelpCircle className="h-6 w-6" />, href: '/admin/questions', color: 'text-cyan-600' },
    { title: 'Giáo viên', icon: <UserCheck className="h-6 w-6" />, href: '/admin/accounts/teachers', color: 'text-blue-600' },
    { title: 'Học sinh', icon: <User className="h-6 w-6" />, href: '/admin/accounts/students', color: 'text-purple-600' },
    { title: 'Wallet', icon: <Wallet className="h-6 w-6" />, href: '/admin/wallet', color: 'text-yellow-600' },
  ];

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Tổng quan', icon: <BarChart3 className="h-5 w-5" /> },
    { id: 'content', label: 'Nội dung', icon: <BookOpen className="h-5 w-5" /> },
    { id: 'users', label: 'Người dùng', icon: <Users className="h-5 w-5" /> },
    { id: 'assessments', label: 'Đánh giá', icon: <ClipboardList className="h-5 w-5" /> },
  ];

  const renderStatCard = (stat: StatCard, index: number) => (
    <Card key={index} className="relative overflow-hidden hover:shadow-lg transition-shadow">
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
  );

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
          <nav className="-mb-px flex space-x-4 overflow-x-auto" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  group inline-flex items-center px-4 py-3 border-b-2 font-medium text-sm whitespace-nowrap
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
          {/* Overview Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {isLoading ? (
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
              <div className="col-span-4">
                <Card>
                  <div className="text-center py-4">
                    <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
                    <p className="text-sm text-red-600">Lỗi khi tải dữ liệu dashboard: {error}</p>
                  </div>
                </Card>
              </div>
            ) : (
              overviewStats.map((stat, index) => renderStatCard(stat, index))
            )}
          </div>

          {/* Quick Actions */}
          <Card>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-6">Thao tác nhanh</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {quickActions.map((action, index) => (
                <Link
                  key={index}
                  to={action.href}
                  className="flex flex-col items-center justify-center p-4 rounded-lg border border-gray-200 hover:border-primary-500 hover:bg-primary-50 transition-colors group"
                >
                  <div className={`flex-shrink-0 mb-3 ${action.color}`}>
                    {action.icon}
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-900 group-hover:text-primary-600">
                      {action.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          {/* Charts Section */}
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
              data={accountsChart?.data || []}
              title="Biểu đồ tài khoản (Tháng hiện tại)"
              isLoading={isLoadingAccountsChart}
              error={accountsChartError}
              color="#8b5cf6"
            />
          </Card>
        </>
      )}

      {activeTab === 'content' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-6">
            {isLoading ? (
              Array.from({ length: 10 }).map((_, index) => (
                <Card key={index} className="relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="h-4 bg-gray-200 rounded w-20 mb-2 animate-pulse"></div>
                      <div className="h-6 bg-gray-200 rounded w-12 animate-pulse"></div>
                    </div>
                    <div className="flex-shrink-0 ml-2">
                      <div className="h-6 w-6 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              contentStats.map((stat, index) => renderStatCard(stat, index))
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <DashboardTabContent
              chartType="lesson-plans"
              title="Giáo án"
              showFilter={true}
              defaultFilter="MONTH"
            />
            <DashboardTabContent
              chartType="questions"
              title="Câu hỏi"
              showFilter={true}
              defaultFilter="MONTH"
            />
            <DashboardTabContent
              chartType="topics"
              title="Chủ đề"
              showFilter={true}
              defaultFilter="MONTH"
            />
            <DashboardTabContent
              chartType="curriculums"
              title="Khung chương trình"
              showFilter={true}
              defaultFilter="MONTH"
            />
          </div>
        </>
      )}

      {activeTab === 'users' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, index) => (
                <Card key={index} className="relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="h-4 bg-gray-200 rounded w-24 mb-2 animate-pulse"></div>
                      <div className="h-8 bg-gray-200 rounded w-16 animate-pulse"></div>
                    </div>
                    <div className="flex-shrink-0 ml-4">
                      <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              userStats.map((stat, index) => renderStatCard(stat, index))
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <DashboardTabContent
              chartType="accounts"
              title="Tài khoản"
              showFilter={true}
              defaultFilter="MONTH"
            />
            <DashboardTabContent
              chartType="classrooms"
              title="Lớp học"
              showFilter={true}
              defaultFilter="MONTH"
            />
          </div>
        </>
      )}

      {activeTab === 'assessments' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-6">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <Card key={index} className="relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="h-4 bg-gray-200 rounded w-20 mb-2 animate-pulse"></div>
                      <div className="h-6 bg-gray-200 rounded w-12 animate-pulse"></div>
                    </div>
                    <div className="flex-shrink-0 ml-2">
                      <div className="h-6 w-6 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              assessmentStats.map((stat, index) => renderStatCard(stat, index))
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <DashboardTabContent
              chartType="exams"
              title="Đề thi"
              showFilter={true}
              defaultFilter="MONTH"
            />
            <DashboardTabContent
              chartType="matrices"
              title="Ma trận"
              showFilter={true}
              defaultFilter="MONTH"
            />
          </div>
        </>
      )}
    </div>
  );
};