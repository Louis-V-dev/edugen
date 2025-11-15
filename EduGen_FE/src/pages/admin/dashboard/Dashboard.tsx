import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../../components/common/Card';
import { DashboardTabContent } from '../../../components/dashboard/DashboardTabContent';
import { Chart } from '../../../components/dashboard/Chart';
import { useDashboard } from '../../../hooks/useDashboard';
import { useDashboardChart } from '../../../hooks/useDashboardChart';
import { useAuthStore } from '../../../store/useAuthStore';
import { dashboardService } from '../../../services/dashboardService';
import { notify } from '../../../components/common/Toast';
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
  MessageSquare,
  Sparkles,
  DollarSign,
  Download
} from 'lucide-react';

type TabType = 'overview' | 'content' | 'users' | 'assessments' | 'revenue';

interface StatCard {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  bgGradient: string;
  iconBg: string;
}

export const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const { dashboardSummary, isLoading, error } = useDashboard();
  const userRole = useAuthStore((state) => state.user?.role);
  const isAdmin = userRole === "ADMIN";
  const [revenueReport, setRevenueReport] = useState<any>(null);
  const [isLoadingRevenue, setIsLoadingRevenue] = useState(false);
  
  // Default to last month (1 month ago to today)
  const getDefaultStartDate = () => {
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    return date.toISOString().split('T')[0];
  };
  
  const getDefaultEndDate = () => {
    return new Date().toISOString().split('T')[0];
  };
  
  const [startDate, setStartDate] = useState<string>(getDefaultStartDate());
  const [endDate, setEndDate] = useState<string>(getDefaultEndDate());

  const loadRevenueReport = async () => {
    setIsLoadingRevenue(true);
    try {
      const report = await dashboardService.getRevenueReport(startDate || undefined, endDate || undefined);
      setRevenueReport(report);
    } catch (error: any) {
      notify.error('Lỗi khi tải báo cáo doanh thu: ' + (error.message || 'Unknown error'));
    } finally {
      setIsLoadingRevenue(false);
    }
  };

  const handleExportRevenue = async () => {
    try {
      await dashboardService.exportRevenueReport(startDate || undefined, endDate || undefined);
      notify.success('Xuất báo cáo doanh thu thành công!');
    } catch (error: any) {
      notify.error('Lỗi khi xuất báo cáo: ' + (error.message || 'Unknown error'));
    }
  };

  // Auto-load report when revenue tab is opened for the first time
  useEffect(() => {
    if (activeTab === 'revenue' && isAdmin && !revenueReport && !isLoadingRevenue && startDate && endDate) {
      loadRevenueReport();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, isAdmin]);
  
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

  // Group stats by category with enhanced styling
  const contentStats = useMemo<StatCard[]>(() => {
    if (!dashboardSummary) {
      return Array(10).fill(null).map(() => ({
        title: '...',
        value: '0',
        icon: <BookOpen className="h-6 w-6" />,
        color: 'text-gray-400',
        bgGradient: 'from-gray-50 to-gray-100',
        iconBg: 'bg-gray-100'
      }));
    }

    return [
      {
        title: 'Khối lớp',
        value: formatNumber(dashboardSummary.totalGrades),
        icon: <GraduationCap className="h-6 w-6 text-white" />,
        color: 'text-blue-700',
        bgGradient: 'from-blue-50 via-blue-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600'
      },
      {
        title: 'Chủ đề',
        value: formatNumber(dashboardSummary.totalTopics),
        icon: <FolderOpen className="h-6 w-6 text-white" />,
        color: 'text-purple-700',
        bgGradient: 'from-purple-50 via-purple-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-purple-500 to-purple-600'
      },
      {
        title: 'Khung chương trình',
        value: formatNumber(dashboardSummary.totalCurriculums),
        icon: <BookMarked className="h-6 w-6 text-white" />,
        color: 'text-indigo-700',
        bgGradient: 'from-indigo-50 via-indigo-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-indigo-500 to-indigo-600'
      },
      {
        title: 'Giáo án',
        value: formatNumber(dashboardSummary.totalLessonPlans),
        icon: <BookOpen className="h-6 w-6 text-white" />,
        color: 'text-primary-700',
        bgGradient: 'from-primary-50 via-primary-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-primary-500 to-primary-600'
      },
      {
        title: 'Bài học',
        value: formatNumber(dashboardSummary.totalLessons),
        icon: <BookText className="h-6 w-6 text-white" />,
        color: 'text-teal-700',
        bgGradient: 'from-teal-50 via-teal-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-teal-500 to-teal-600'
      },
      {
        title: 'Câu hỏi',
        value: formatNumber(dashboardSummary.totalQuestions),
        icon: <HelpCircle className="h-6 w-6 text-white" />,
        color: 'text-cyan-700',
        bgGradient: 'from-cyan-50 via-cyan-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-cyan-500 to-cyan-600'
      },
      {
        title: 'Đoạn văn',
        value: formatNumber(dashboardSummary.totalPassages),
        icon: <FileText className="h-6 w-6 text-white" />,
        color: 'text-amber-700',
        bgGradient: 'from-amber-50 via-amber-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-amber-500 to-amber-600'
      },
      {
        title: 'Mức độ',
        value: formatNumber(dashboardSummary.totalLevels),
        icon: <Layers className="h-6 w-6 text-white" />,
        color: 'text-green-700',
        bgGradient: 'from-green-50 via-green-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-green-500 to-green-600'
      },
      {
        title: 'Ma trận',
        value: formatNumber(dashboardSummary.totalMatrices),
        icon: <Grid3x3 className="h-6 w-6 text-white" />,
        color: 'text-red-700',
        bgGradient: 'from-red-50 via-red-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-red-500 to-red-600'
      },
      {
        title: 'Chi tiết ma trận',
        value: formatNumber(dashboardSummary.totalMatrixDetails),
        icon: <Eye className="h-6 w-6 text-white" />,
        color: 'text-pink-700',
        bgGradient: 'from-pink-50 via-pink-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-pink-500 to-pink-600'
      },
    ];
  }, [dashboardSummary]);

  const userStats = useMemo<StatCard[]>(() => {
    if (!dashboardSummary) {
      return Array(3).fill(null).map(() => ({
        title: '...',
        value: '0',
        icon: <Users className="h-6 w-6" />,
        color: 'text-gray-400',
        bgGradient: 'from-gray-50 to-gray-100',
        iconBg: 'bg-gray-100'
      }));
    }

    return [
      {
        title: 'Tổng người dùng',
        value: formatNumber(dashboardSummary.activeUsers),
        icon: <Users className="h-6 w-6 text-white" />,
        color: 'text-green-700',
        bgGradient: 'from-green-50 via-emerald-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-green-500 to-emerald-600'
      },
      {
        title: 'Giáo viên',
        value: formatNumber(dashboardSummary.totalTeachers),
        icon: <UserCheck className="h-6 w-6 text-white" />,
        color: 'text-blue-700',
        bgGradient: 'from-blue-50 via-sky-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-blue-500 to-sky-600'
      },
      {
        title: 'Học sinh',
        value: formatNumber(dashboardSummary.totalStudents),
        icon: <User className="h-6 w-6 text-white" />,
        color: 'text-purple-700',
        bgGradient: 'from-purple-50 via-violet-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-purple-500 to-violet-600'
      },
    ];
  }, [dashboardSummary]);

  const assessmentStats = useMemo<StatCard[]>(() => {
    if (!dashboardSummary) {
      return Array(5).fill(null).map(() => ({
        title: '...',
        value: '0',
        icon: <ClipboardList className="h-6 w-6" />,
        color: 'text-gray-400',
        bgGradient: 'from-gray-50 to-gray-100',
        iconBg: 'bg-gray-100'
      }));
    }

    return [
      {
        title: 'Lớp học',
        value: formatNumber(dashboardSummary.totalClassrooms),
        icon: <School className="h-6 w-6 text-white" />,
        color: 'text-blue-700',
        bgGradient: 'from-blue-50 via-blue-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600'
      },
      {
        title: 'Đề thi',
        value: formatNumber(dashboardSummary.totalExams),
        icon: <ClipboardList className="h-6 w-6 text-white" />,
        color: 'text-orange-700',
        bgGradient: 'from-orange-50 via-amber-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-orange-500 to-amber-600'
      },
      {
        title: 'Lần làm bài',
        value: formatNumber(dashboardSummary.totalExamAttempts),
        icon: <Target className="h-6 w-6 text-white" />,
        color: 'text-red-700',
        bgGradient: 'from-red-50 via-rose-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-red-500 to-rose-600'
      },
      {
        title: 'Câu trả lời',
        value: formatNumber(dashboardSummary.totalStudentAnswers),
        icon: <MessageSquare className="h-6 w-6 text-white" />,
        color: 'text-teal-700',
        bgGradient: 'from-teal-50 via-cyan-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-teal-500 to-cyan-600'
      },
      {
        title: 'Giao dịch ví',
        value: formatNumber(dashboardSummary.totalWalletTransactions),
        icon: <Wallet className="h-6 w-6 text-white" />,
        color: 'text-yellow-700',
        bgGradient: 'from-yellow-50 via-amber-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-yellow-500 to-amber-600'
      },
    ];
  }, [dashboardSummary]);

  const overviewStats = useMemo<StatCard[]>(() => {
    if (!dashboardSummary) {
      return [
        { title: 'Giáo án', value: '0', icon: <BookOpen className="h-8 w-8 text-white" />, color: 'text-primary-700', bgGradient: 'from-primary-50 to-white', iconBg: 'bg-gradient-to-br from-primary-500 to-primary-600' },
        { title: 'Câu hỏi', value: '0', icon: <HelpCircle className="h-8 w-8 text-white" />, color: 'text-blue-700', bgGradient: 'from-blue-50 to-white', iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600' },
        { title: 'Người dùng', value: '0', icon: <Users className="h-8 w-8 text-white" />, color: 'text-green-700', bgGradient: 'from-green-50 to-white', iconBg: 'bg-gradient-to-br from-green-500 to-green-600' },
        { title: 'Tỷ lệ hoàn thành', value: '0%', icon: <TrendingUp className="h-8 w-8 text-white" />, color: 'text-purple-700', bgGradient: 'from-purple-50 to-white', iconBg: 'bg-gradient-to-br from-purple-500 to-purple-600' },
      ];
    }

    return [
      {
        title: 'Giáo án',
        value: formatNumber(dashboardSummary.totalLessonPlans),
        icon: <BookOpen className="h-8 w-8 text-white" />,
        color: 'text-primary-700',
        bgGradient: 'from-primary-50 via-primary-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-primary-500 to-primary-600'
      },
      {
        title: 'Câu hỏi',
        value: formatNumber(dashboardSummary.totalQuestions),
        icon: <HelpCircle className="h-8 w-8 text-white" />,
        color: 'text-blue-700',
        bgGradient: 'from-blue-50 via-blue-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600'
      },
      {
        title: 'Người dùng',
        value: formatNumber(dashboardSummary.activeUsers),
        icon: <Users className="h-8 w-8 text-white" />,
        color: 'text-green-700',
        bgGradient: 'from-green-50 via-emerald-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-green-500 to-emerald-600'
      },
      {
        title: 'Tỷ lệ hoàn thành',
        value: formatPercentage(dashboardSummary.completionRate),
        icon: <TrendingUp className="h-8 w-8 text-white" />,
        color: 'text-purple-700',
        bgGradient: 'from-purple-50 via-violet-50/50 to-white',
        iconBg: 'bg-gradient-to-br from-purple-500 to-violet-600'
      },
    ];
  }, [dashboardSummary]);

  const quickActions = [
    ...(isAdmin ? [{ title: 'Khối lớp', icon: GraduationCap, href: '/admin/grades', color: 'text-blue-600', bgColor: 'bg-blue-50 hover:bg-blue-100' }] : []),
    { title: 'Chủ đề', icon: FolderOpen, href: '/admin/topics', color: 'text-purple-600', bgColor: 'bg-purple-50 hover:bg-purple-100' },
    { title: 'Lớp học', icon: School, href: '/admin/classrooms', color: 'text-green-600', bgColor: 'bg-green-50 hover:bg-green-100' },
    ...(isAdmin ? [{ title: 'Khung chương trình', icon: BookMarked, href: '/admin/curriculum', color: 'text-indigo-600', bgColor: 'bg-indigo-50 hover:bg-indigo-100' }] : []),
    { title: 'Mức độ', icon: Layers, href: '/admin/levels', color: 'text-teal-600', bgColor: 'bg-teal-50 hover:bg-teal-100' },
    ...(isAdmin ? [{ title: 'Ma trận', icon: Grid3x3, href: '/admin/matrices', color: 'text-red-600', bgColor: 'bg-red-50 hover:bg-red-100' }] : []),
    { title: 'Đề thi', icon: ClipboardList, href: '/admin/exams', color: 'text-orange-600', bgColor: 'bg-orange-50 hover:bg-orange-100' },
    { title: 'Giáo án', icon: BookOpen, href: '/admin/lesson-plans', color: 'text-primary-600', bgColor: 'bg-primary-50 hover:bg-primary-100' },
    { title: 'Câu hỏi', icon: HelpCircle, href: '/admin/questions', color: 'text-cyan-600', bgColor: 'bg-cyan-50 hover:bg-cyan-100' },
    { title: 'Bài đọc', icon: FileText, href: '/admin/passages', color: 'text-indigo-600', bgColor: 'bg-indigo-50 hover:bg-indigo-100' },
    { title: 'Ví', icon: Wallet, href: '/admin/wallet', color: 'text-yellow-600', bgColor: 'bg-yellow-50 hover:bg-yellow-100' },
    ...(isAdmin ? [{ title: 'Giáo viên', icon: UserCheck, href: '/admin/accounts/teachers', color: 'text-blue-600', bgColor: 'bg-blue-50 hover:bg-blue-100' }] : []),
    ...(isAdmin ? [{ title: 'Học sinh', icon: User, href: '/admin/accounts/students', color: 'text-purple-600', bgColor: 'bg-purple-50 hover:bg-purple-100' }] : []),
  ];

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Tổng quan', icon: <BarChart3 className="h-5 w-5" /> },
    { id: 'content', label: 'Nội dung', icon: <BookOpen className="h-5 w-5" /> },
    { id: 'users', label: 'Người dùng', icon: <Users className="h-5 w-5" /> },
    { id: 'assessments', label: 'Đánh giá', icon: <ClipboardList className="h-5 w-5" /> },
    ...(isAdmin ? [{ id: 'revenue' as TabType, label: 'Doanh thu', icon: <DollarSign className="h-5 w-5" /> }] : []),
  ];

  const renderStatCard = (stat: StatCard, index: number) => (
    <div
      key={index}
      className={`relative overflow-hidden rounded-2xl border border-gray-200/60 bg-gradient-to-br ${stat.bgGradient} p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group`}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/20 to-transparent rounded-full -mr-16 -mt-16"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-white/10 to-transparent rounded-full -ml-12 -mb-12"></div>
      
      <div className="relative flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold ${stat.color} mb-2 opacity-90`}>{stat.title}</p>
          <p className={`text-3xl font-bold ${stat.color} tracking-tight`}>{stat.value}</p>
        </div>
        <div className={`flex-shrink-0 ml-4 ${stat.iconBg} p-4 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          {stat.icon}
        </div>
      </div>
      
      {/* Hover effect overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 pb-12">
      <div className="space-y-8 px-4 sm:px-6 lg:px-8 py-8">
        {/* Enhanced Header */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 via-blue-500/10 to-purple-500/10 rounded-3xl blur-3xl"></div>
          <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white/50 shadow-xl">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl shadow-lg">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-gray-900 via-primary-600 to-purple-600 bg-clip-text text-transparent">
                  Tổng quan hệ thống
                </h1>
                <p className="mt-2 text-base text-gray-600 font-medium">
                  Chào mừng trở lại! Đây là tổng quan về hoạt động của hệ thống EduGen.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Tabs Navigation */}
        <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
          <div className="border-b border-gray-200/60">
            <nav className="-mb-px flex space-x-2 overflow-x-auto" aria-label="Tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    group relative inline-flex items-center px-6 py-4 border-b-3 font-semibold text-sm whitespace-nowrap rounded-t-xl transition-all duration-300
                    ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600 bg-primary-50/50 shadow-sm'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50/50'
                    }
                  `}
                >
                  <span className={`mr-2 transition-transform duration-300 ${activeTab === tab.id ? 'scale-110' : 'group-hover:scale-110'}`}>
                    {tab.icon}
                  </span>
                  {tab.label}
                  {activeTab === tab.id && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 to-purple-500 rounded-full"></div>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </Card>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <>
            {/* Overview Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="rounded-2xl bg-white p-6 shadow-lg animate-pulse">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="h-4 bg-gray-200 rounded w-24 mb-3"></div>
                        <div className="h-8 bg-gray-200 rounded w-20"></div>
                      </div>
                      <div className="h-12 w-12 bg-gray-200 rounded-xl"></div>
                    </div>
                  </div>
                ))
              ) : error ? (
                <div className="col-span-4">
                  <Card className="bg-red-50 border-red-200">
                    <div className="text-center py-8">
                      <div className="inline-flex p-4 bg-red-100 rounded-full mb-4">
                        <AlertCircle className="h-8 w-8 text-red-600" />
                      </div>
                      <p className="text-base font-semibold text-red-800">Lỗi khi tải dữ liệu dashboard</p>
                      <p className="text-sm text-red-600 mt-2">{error}</p>
                    </div>
                  </Card>
                </div>
              ) : (
                overviewStats.map((stat, index) => renderStatCard(stat, index))
              )}
            </div>

            {/* Enhanced Quick Actions */}
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Thao tác nhanh</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {quickActions.map((action, index) => {
                  const IconComponent = action.icon;
                  return (
                    <Link
                      key={index}
                      to={action.href}
                      className={`
                        group relative flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-gray-200/60 
                        ${action.bgColor} transition-all duration-300 transform hover:-translate-y-2 hover:shadow-xl overflow-hidden
                      `}
                    >
                      {/* Background gradient on hover */}
                      <div className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      
                      <div className={`relative flex-shrink-0 mb-3 ${action.color} transform group-hover:scale-110 transition-transform duration-300`}>
                        <IconComponent className="h-8 w-8" />
                      </div>
                      <div className="relative text-center">
                        <p className={`text-sm font-bold ${action.color} group-hover:text-gray-900 transition-colors duration-300`}>
                          {action.title}
                        </p>
                      </div>
                      
                      {/* Corner accent */}
                      <div className="absolute top-2 right-2 w-3 h-3 bg-gradient-to-br from-white/60 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </Link>
                  );
                })}
              </div>
            </Card>

            {/* Enhanced Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                <Chart
                  data={lessonPlansChart?.data || []}
                  title="Biểu đồ giáo án"
                  isLoading={isLoadingLessonPlansChart}
                  error={lessonPlansChartError}
                  color="#3b82f6"
                  variant="area"
                />
              </Card>
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                <Chart
                  data={questionsChart?.data || []}
                  title="Biểu đồ câu hỏi"
                  isLoading={isLoadingQuestionsChart}
                  error={questionsChartError}
                  color="#10b981"
                  variant="composed"
                />
              </Card>
            </div>
            
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
              <Chart
                data={accountsChart?.data || []}
                title="Biểu đồ tài khoản"
                isLoading={isLoadingAccountsChart}
                error={accountsChartError}
                color="#8b5cf6"
                variant="line"
              />
            </Card>
          </>
        )}

        {activeTab === 'content' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
              {isLoading ? (
                Array.from({ length: 10 }).map((_, index) => (
                  <div key={index} className="rounded-2xl bg-white p-6 shadow-lg animate-pulse">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
                        <div className="h-6 bg-gray-200 rounded w-12"></div>
                      </div>
                      <div className="h-10 w-10 bg-gray-200 rounded-xl"></div>
                    </div>
                  </div>
                ))
              ) : (
                contentStats.map((stat, index) => renderStatCard(stat, index))
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
              <DashboardTabContent
                chartType="lesson-plans"
                title="Giáo án"
                showFilter={true}
                defaultFilter="MONTH"
                chartVariant="area"
                color="#3b82f6"
              />
              <DashboardTabContent
                chartType="questions"
                title="Câu hỏi"
                showFilter={true}
                defaultFilter="MONTH"
                chartVariant="composed"
                color="#10b981"
              />
              <DashboardTabContent
                chartType="topics"
                title="Chủ đề"
                showFilter={true}
                defaultFilter="MONTH"
                chartVariant="bar"
                color="#a855f7"
              />
              <DashboardTabContent
                chartType="curriculums"
                title="Khung chương trình"
                showFilter={true}
                defaultFilter="MONTH"
                chartVariant="radar"
                color="#6366f1"
              />
            </div>
          </>
        )}

        {activeTab === 'users' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="rounded-2xl bg-white p-6 shadow-lg animate-pulse">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                        <div className="h-8 bg-gray-200 rounded w-16"></div>
                      </div>
                      <div className="h-12 w-12 bg-gray-200 rounded-xl"></div>
                    </div>
                  </div>
                ))
              ) : (
                userStats.map((stat, index) => renderStatCard(stat, index))
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
              <DashboardTabContent
                chartType="accounts"
                title="Tài khoản"
                showFilter={true}
                defaultFilter="MONTH"
                chartVariant="line"
                color="#8b5cf6"
              />
              <DashboardTabContent
                chartType="classrooms"
                title="Lớp học"
                showFilter={true}
                defaultFilter="MONTH"
                chartVariant="pie"
                color="#06b6d4"
              />
            </div>
          </>
        )}

        {activeTab === 'assessments' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="rounded-2xl bg-white p-6 shadow-lg animate-pulse">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
                        <div className="h-6 bg-gray-200 rounded w-12"></div>
                      </div>
                      <div className="h-10 w-10 bg-gray-200 rounded-xl"></div>
                    </div>
                  </div>
                ))
              ) : (
                assessmentStats.map((stat, index) => renderStatCard(stat, index))
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
              <DashboardTabContent
                chartType="exams"
                title="Đề thi"
                showFilter={true}
                defaultFilter="MONTH"
                chartVariant="composed"
                color="#f97316"
              />
              <DashboardTabContent
                chartType="matrices"
                title="Ma trận"
                showFilter={true}
                defaultFilter="MONTH"
                chartVariant="bar"
                color="#ef4444"
              />
            </div>
          </>
        )}

        {activeTab === 'revenue' && isAdmin && (
          <>
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-green-500 to-green-600 rounded-lg">
                    <DollarSign className="h-5 w-5 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Báo cáo doanh thu</h2>
                </div>
                <button
                  onClick={handleExportRevenue}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Xuất Excel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Từ ngày</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Đến ngày</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={loadRevenueReport}
                    disabled={isLoadingRevenue}
                    className="w-full px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isLoadingRevenue ? 'Đang tải...' : 'Tải báo cáo'}
                  </button>
                </div>
              </div>

              {revenueReport && (
                <div className="space-y-6">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
                      <p className="text-sm text-green-700 font-medium mb-1">Tổng doanh thu</p>
                      <p className="text-2xl font-bold text-green-900">
                        {revenueReport.totalRevenue ? Number(revenueReport.totalRevenue).toLocaleString('vi-VN') : '0'} điểm
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
                      <p className="text-sm text-blue-700 font-medium mb-1">Điểm kiếm được</p>
                      <p className="text-2xl font-bold text-blue-900">
                        {revenueReport.totalPointsEarned ? Number(revenueReport.totalPointsEarned).toLocaleString('vi-VN') : '0'} điểm
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
                      <p className="text-sm text-purple-700 font-medium mb-1">Điểm đã đổi</p>
                      <p className="text-2xl font-bold text-purple-900">
                        {revenueReport.totalPointsExchanged ? Number(revenueReport.totalPointsExchanged).toLocaleString('vi-VN') : '0'} điểm
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl border border-orange-200">
                      <p className="text-sm text-orange-700 font-medium mb-1">Token đã dùng</p>
                      <p className="text-2xl font-bold text-orange-900">
                        {revenueReport.totalTokensUsed ? Number(revenueReport.totalTokensUsed).toLocaleString('vi-VN') : '0'} token
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-xl border border-gray-200">
                      <p className="text-sm text-gray-700 font-medium mb-1">Tổng giao dịch</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {revenueReport.totalTransactions ? Number(revenueReport.totalTransactions).toLocaleString('vi-VN') : '0'}
                      </p>
                    </div>
                  </div>

                  {/* Charts Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Revenue by Date Chart */}
                    {revenueReport.revenueByDate && revenueReport.revenueByDate.length > 0 && (
                      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
                        <Chart
                          data={revenueReport.revenueByDate.map((item: any) => {
                            // Format date based on range length
                            const dateRange = revenueReport.revenueByDate.length;
                            let dateLabel = 'N/A';
                            
                            if (item.date) {
                              const date = new Date(item.date);
                              if (dateRange <= 31) {
                                // For monthly view: show dd/mm
                                dateLabel = date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
                              } else if (dateRange <= 90) {
                                // For quarterly view: show dd/mm/yy
                                dateLabel = date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: '2-digit' });
                              } else {
                                // For longer ranges: show dd/mm/yyyy
                                dateLabel = date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
                              }
                            }
                            
                            return {
                              label: dateLabel,
                              value: item.totalPoints ? Number(item.totalPoints) : 0
                            };
                          })}
                          title="Doanh thu theo ngày (Điểm)"
                          color="#10b981"
                          variant="area"
                        />
                      </Card>
                    )}

                    {/* Revenue by Type Chart */}
                    {revenueReport.revenueByType && revenueReport.revenueByType.length > 0 && (
                      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
                        <Chart
                          data={revenueReport.revenueByType.map((item: any) => ({
                            label: item.transactionType === 'EARN_POINTS' ? 'Kiếm điểm' 
                                  : item.transactionType === 'EXCHANGE_POINTS' ? 'Đổi điểm'
                                  : item.transactionType === 'USE_TOKEN' ? 'Dùng token'
                                  : item.transactionType || 'Khác',
                            value: item.totalPoints ? Number(item.totalPoints) : 0
                          }))}
                          title="Doanh thu theo loại giao dịch"
                          color="#3b82f6"
                          variant="bar"
                        />
                      </Card>
                    )}
                  </div>

                  {/* Transactions Table */}
                  {revenueReport.items && revenueReport.items.length > 0 && (
                    <div className="overflow-x-auto">
                      <table className="min-w-full bg-white rounded-lg overflow-hidden shadow-lg">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STT</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Người dùng</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Loại</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Điểm</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Token</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {revenueReport.items.slice(0, 20).map((item: any, index: number) => (
                            <tr key={item.transactionId || index} className="hover:bg-gray-50">
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{index + 1}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{item.userName || 'N/A'}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{item.transactionType || 'N/A'}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                                {item.pointsChange ? Number(item.pointsChange).toLocaleString('vi-VN') : '0'}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                                {item.tokensChange ? Number(item.tokensChange).toLocaleString('vi-VN') : '0'}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                                {item.transactionDate || 'N/A'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {revenueReport.items.length > 20 && (
                        <p className="mt-2 text-sm text-gray-500 text-center">
                          Hiển thị 20/{revenueReport.items.length} giao dịch. Xem đầy đủ trong file Excel.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {!revenueReport && !isLoadingRevenue && (
                <div className="text-center py-12 text-gray-500">
                  <DollarSign className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>Chọn khoảng thời gian và nhấn "Tải báo cáo" để xem dữ liệu</p>
                </div>
              )}
            </Card>
          </>
        )}
      </div>
    </div>
  );
};