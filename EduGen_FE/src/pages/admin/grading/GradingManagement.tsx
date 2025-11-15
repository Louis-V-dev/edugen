import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCcw, ClipboardCheck, User, Clock, CheckCircle2, AlertCircle, Search } from 'lucide-react';
import { attemptsService } from '../../../services/attemptsService';
import { examService } from '../../../services/examService';
import type { AttemptsResponseDto } from '../../../services/attemptsService';
import type { ExamResponseDto } from '../../../types';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { GradingDetailModal } from '../../../components/feature/grading/GradingDetailModal';

export const GradingManagement: React.FC = () => {
  const [attempts, setAttempts] = useState<AttemptsResponseDto[]>([]);
  const [exams, setExams] = useState<ExamResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAttemptId, setSelectedAttemptId] = useState<number | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const fetchAttempts = useCallback(async () => {
    try {
      const data = await attemptsService.getAllAttempts();
      // Đảm bảo data là một array
      setAttempts(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      console.error('Không thể tải danh sách bài làm:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách bài làm';
      setError(message);
      setAttempts([]); // Đặt về mảng rỗng nếu có lỗi
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  const fetchExams = useCallback(async () => {
    try {
      const data = await examService.getExams();
      setExams(data);
    } catch (err) {
      console.error('Không thể tải danh sách đề thi:', err);
    }
  }, []);

  useEffect(() => {
    fetchAttempts();
    fetchExams();
  }, [fetchAttempts, fetchExams]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchAttempts();
  };

  const handleOpenDetails = (attemptId: number) => {
    setSelectedAttemptId(attemptId);
    setIsDetailOpen(true);
  };

  const handleCloseDetails = () => {
    setIsDetailOpen(false);
    setSelectedAttemptId(null);
  };

  const handleDetailUpdated = useCallback(async () => {
    await fetchAttempts();
  }, [fetchAttempts]);

  const formatDateTime = (value?: string | null) => {
    if (!value) return '—';
    const dt = new Date(value);
    if (Number.isNaN(dt.getTime())) return '—';
    return dt.toLocaleString('vi-VN', { hour12: false });
  };

  const getStatusLabel = (status?: string | null) => {
    switch (status) {
      case 'PENDING':
        return 'Chờ làm';
      case 'IN_PROGRESS':
        return 'Đang làm';
      case 'COMPLETED':
        return 'Đã hoàn thành';
      case 'CANCELLED':
        return 'Đã hủy';
      default:
        return 'Không xác định';
    }
  };

  const getStatusStyle = (status?: string | null) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-50 text-yellow-700 ring-yellow-200';
      case 'IN_PROGRESS':
        return 'bg-blue-50 text-blue-700 ring-blue-200';
      case 'COMPLETED':
        return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
      case 'CANCELLED':
        return 'bg-red-50 text-red-700 ring-red-200';
      default:
        return 'bg-gray-50 text-gray-700 ring-gray-200';
    }
  };

  const filteredAttempts = useMemo(() => {
    return attempts.filter((attempt) => {
      // Filter by search term (student name, exam name)
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const examName = exams.find((e) => e.id === attempt.examId)?.name || '';
        if (!examName.toLowerCase().includes(searchLower)) {
          return false;
        }
      }

      // Filter by exam
      if (selectedExamId && attempt.examId !== selectedExamId) {
        return false;
      }

      // Filter by status
      if (statusFilter !== 'ALL' && attempt.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [attempts, searchTerm, selectedExamId, statusFilter, exams]);

  const totalAttempts = filteredAttempts.length;
  const completedAttempts = useMemo(
    () => filteredAttempts.filter((attempt) => attempt.status === 'COMPLETED').length,
    [filteredAttempts]
  );
  const pendingGrading = useMemo(
    () => filteredAttempts.filter((attempt) => attempt.status === 'COMPLETED' && !attempt.score).length,
    [filteredAttempts]
  );
  const averageScore = useMemo(() => {
    const scoredAttempts = filteredAttempts.filter((attempt) => attempt.score != null);
    if (scoredAttempts.length === 0) return 0;
    const sum = scoredAttempts.reduce((acc, attempt) => acc + (attempt.score || 0), 0);
    return (sum / scoredAttempts.length).toFixed(1);
  }, [filteredAttempts]);

  const hasAttempts = filteredAttempts.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý chấm điểm</h1>
          <p className="mt-1 text-sm text-gray-600">
            Xem và chấm điểm các bài làm của học sinh, theo dõi tiến độ và kết quả.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={handleRefresh}
            loading={isRefreshing}
            className="flex items-center gap-2"
          >
            <RefreshCcw className="h-4 w-4" />
            Làm mới
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Tổng số bài làm</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">{totalAttempts}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-primary-600">
              <ClipboardCheck className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-500">Tất cả các bài làm đã nộp</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Đã hoàn thành</p>
              <p className="mt-1 text-2xl font-semibold text-emerald-600">{completedAttempts}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-500">Bài làm đã hoàn thành</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Chờ chấm điểm</p>
              <p className="mt-1 text-2xl font-semibold text-orange-600">{pendingGrading}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600">
              <AlertCircle className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-500">Bài làm chưa được chấm</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Điểm trung bình</p>
              <p className="mt-1 text-2xl font-semibold text-blue-600">{averageScore}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-500">Điểm trung bình của các bài đã chấm</p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Tìm kiếm</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                type="text"
                placeholder="Tìm theo tên đề thi..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Lọc theo đề thi</label>
            <select
              value={selectedExamId || ''}
              onChange={(e) => setSelectedExamId(e.target.value ? Number(e.target.value) : null)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            >
              <option value="">Tất cả đề thi</option>
              {exams.map((exam) => (
                <option key={exam.id} value={exam.id}>
                  {exam.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Lọc theo trạng thái</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            >
              <option value="ALL">Tất cả</option>
              <option value="PENDING">Chờ làm</option>
              <option value="IN_PROGRESS">Đang làm</option>
              <option value="COMPLETED">Đã hoàn thành</option>
              <option value="CANCELLED">Đã hủy</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Danh sách bài làm</h2>
        </div>

        {isLoading ? (
          <div className="px-6 py-12">
            <div className="space-y-4">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="h-16 animate-pulse rounded-lg bg-gray-100" />
              ))}
            </div>
          </div>
        ) : !hasAttempts ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-primary-50 text-primary-500 flex items-center justify-center">
              <ClipboardCheck className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-gray-900">Chưa có bài làm nào</h3>
            <p className="mt-2 text-sm text-gray-600">
              Chưa có học sinh nào nộp bài làm.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Học sinh
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Đề thi
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Điểm số
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Thời gian làm bài
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {filteredAttempts.map((attempt) => {
                  const exam = exams.find((e) => e.id === attempt.examId);
                  const needsGrading = attempt.status === 'COMPLETED' && (attempt.score === null || attempt.score === undefined);
                  const isGraded = attempt.status === 'COMPLETED' && attempt.score !== null && attempt.score !== undefined;

                  return (
                    <tr key={attempt.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-primary-600">
                            <User className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              Học sinh #{attempt.userId}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{exam?.name || '—'}</div>
                        {exam && (
                          <div className="mt-1 text-xs text-gray-500">
                            Tổng điểm: {exam.totalPoints} điểm
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${getStatusStyle(attempt.status)} ring-1 ring-inset`}
                        >
                          {getStatusLabel(attempt.status)}
                        </span>
                        {needsGrading && (
                          <div className="mt-1">
                            <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-orange-50 text-orange-600 ring-1 ring-inset ring-orange-200">
                              Cần chấm điểm
                            </span>
                          </div>
                        )}
                        {isGraded && (
                          <div className="mt-1">
                            <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200">
                              Đã chấm điểm
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {attempt.score != null ? (
                          <div className="text-sm font-semibold text-gray-900">
                            {attempt.score.toFixed(1)} / {exam?.totalPoints || '—'}
                          </div>
                        ) : (
                          <div className="text-sm text-gray-400">Chưa chấm</div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div>Bắt đầu: {formatDateTime(attempt.startedAt)}</div>
                        {attempt.completedAt && (
                          <div className="mt-1 text-xs text-gray-400">
                            Hoàn thành: {formatDateTime(attempt.completedAt)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenDetails(attempt.id)}
                          className="flex items-center gap-2"
                        >
                          <ClipboardCheck className="h-4 w-4" />
                          {needsGrading ? 'Chấm điểm' : isGraded ? 'Xem kết quả' : 'Xem chi tiết'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <GradingDetailModal
        attemptId={selectedAttemptId}
        open={isDetailOpen}
        onClose={handleCloseDetails}
        onUpdated={handleDetailUpdated}
      />
    </div>
  );
};

