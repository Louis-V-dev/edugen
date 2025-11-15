import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RefreshCcw, ClipboardList, Timer, Hash, Target, Eye, Upload, Edit } from 'lucide-react';
import { examService } from '../../../services/examService';
import type { ExamResponseDto } from '../../../types';
import { ExamDetailsDrawer } from '../../../components/feature/exam/ExamDetailsDrawer';
import { ExamExportMenu } from '../../../components/feature/exam/ExamExportMenu';
import { ExamImportModal } from '../../../components/feature/exam/ExamImportModal';
import { Button } from '../../../components/common/Button';
import { getAssessmentTypeLabel } from '../../../constants/assessmentTypes';

export const ExamManagement: React.FC = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState<ExamResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const fetchExams = useCallback(async () => {
    try {
      const data = await examService.getExams();
      setExams(data);
      setError(null);
    } catch (err) {
      console.error('Không thể tải danh sách đề thi:', err);
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách đề thi';
      setError(message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchExams();
  };

  const handleOpenDetails = (examId: number) => {
    setSelectedExamId(examId);
    setIsDetailOpen(true);
  };

  const handleCloseDetails = () => {
    setIsDetailOpen(false);
    setSelectedExamId(null);
  };

  const handleOpenEdit = (examId: number) => {
    navigate(`/admin/exams/${examId}/edit`);
  };

  const handleDetailUpdated = useCallback(async () => {
    await fetchExams();
  }, [fetchExams]);

  const totalExams = exams.length;
  const activeExams = useMemo(
    () =>
      exams
        .filter((exam) => exam.isDeleted === false || exam.isDeleted === undefined)
        .filter((exam) => exam.isActive !== false).length,
    [exams],
  );
  const totalDuration = useMemo(() => exams.reduce((sum, exam) => sum + (exam.durationMinutes || 0), 0), [exams]);
  const averagePoints = useMemo(
    () => (totalExams > 0 ? (exams.reduce((sum, exam) => sum + (exam.totalPoints || 0), 0) / totalExams).toFixed(1) : '0.0'),
    [exams, totalExams],
  );

  const formatDateTime = (value?: string | null) => {
    if (!value) return '—';
    const dt = new Date(value);
    if (Number.isNaN(dt.getTime())) return '—';
    return dt.toLocaleString('vi-VN', { hour12: false });
  };

  const hasExams = exams.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý đề thi</h1>
          <p className="mt-1 text-sm text-gray-600">
            Tạo và giám sát các đề thi được sinh từ ma trận, theo dõi trạng thái và thời lượng thực hiện.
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
          <Button
            variant="outline"
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-2"
          >
            <Upload className="h-4 w-4" />
            Nhập đề thi
          </Button>
          <Button
            onClick={() => navigate('/admin/exams/create')}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Tạo đề từ ma trận
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Tổng số đề</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">{totalExams}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-primary-600">
              <ClipboardList className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-500">Bao gồm cả đề đang hoạt động và đã lưu trữ</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Đề đang hoạt động</p>
              <p className="mt-1 text-2xl font-semibold text-emerald-600">{activeExams}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <Target className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-500">Đề chưa bị xóa hoặc vô hiệu hóa</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Tổng thời lượng</p>
              <p className="mt-1 text-2xl font-semibold text-blue-600">{totalDuration}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
              <Timer className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-500">Phút dự kiến dành cho toàn bộ đề</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Điểm trung bình</p>
              <p className="mt-1 text-2xl font-semibold text-orange-600">{averagePoints}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600">
              <Hash className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-500">Trung bình tổng điểm của mỗi đề</p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Danh sách đề thi</h2>
        </div>

        {isLoading ? (
          <div className="px-6 py-12">
            <div className="space-y-4">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="h-16 animate-pulse rounded-lg bg-gray-100" />
              ))}
            </div>
          </div>
        ) : !hasExams ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-primary-50 text-primary-500 flex items-center justify-center">
              <ClipboardList className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-gray-900">Chưa có đề thi nào</h3>
            <p className="mt-2 text-sm text-gray-600">
              Bắt đầu bằng cách tạo đề thi mới từ một ma trận hiện có.
            </p>
            <div className="mt-6">
              <Button onClick={() => navigate('/admin/exams/create')} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Tạo đề thi đầu tiên
              </Button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Thông tin đề thi
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Ma trận nguồn
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Thời lượng / Điểm
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Thời gian tạo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {exams.map((exam) => {
                  type MatrixSummary = NonNullable<typeof exam.matrix> & {
                    assessmentType?: string | null;
                    assessmentTypeLabel?: string | null;
                  };

                  const gradeId = exam.gradeId ?? exam.matrix?.gradeId ?? null;
                  const matrixSummary = (exam.matrix as MatrixSummary | null) ?? null;
                  const assessmentLabel = matrixSummary
                    ? getAssessmentTypeLabel(matrixSummary.assessmentType ?? matrixSummary.assessmentTypeLabel ?? undefined)
                    : 'Không xác định';
                  const isDeleted = exam.isDeleted === true;
                  const isActive = exam.isActive !== false && !isDeleted;

                  return (
                    <tr key={exam.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-gray-900">{exam.name}</span>
                          <span className="text-xs text-gray-500 mt-1 line-clamp-2">
                            {exam.description || 'Chưa có mô tả'}
                          </span>
                          <span className="mt-2 inline-flex items-center gap-1 text-xs text-emerald-600">
                            Lớp: {exam.classroomName ?? 'Chưa gán lớp'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{exam.matrix?.name ?? '—'}</div>
                        <div className="mt-1 text-xs text-gray-500">
                          {gradeId ? `Khối ${gradeId}` : 'Chưa gán khối'} • {assessmentLabel}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{exam.durationMinutes} phút</div>
                        <div className="mt-1 text-xs text-gray-500">{exam.totalPoints} điểm</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                                : 'bg-gray-100 text-gray-600 ring-1 ring-inset ring-gray-200'
                            }`}
                          >
                            {isActive ? 'Hoạt động' : 'Đã lưu trữ'}
                          </span>
                          {isDeleted && (
                            <span className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium bg-red-50 text-red-600 ring-1 ring-inset ring-red-200">
                              Đã xóa
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div>{formatDateTime(exam.createdAt)}</div>
                        <div className="mt-1 text-xs text-gray-400">Cập nhật: {formatDateTime(exam.updatedAt)}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <ExamExportMenu examId={exam.id} examName={exam.name} />
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-1.5"
                            onClick={() => handleOpenDetails(exam.id)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Xem
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-1.5"
                            onClick={() => handleOpenEdit(exam.id)}
                          >
                            <Edit className="h-3.5 w-3.5" />
                            Sửa
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ExamDetailsDrawer
        examId={selectedExamId}
        open={isDetailOpen}
        onClose={handleCloseDetails}
        onUpdated={handleDetailUpdated}
      />

      <ExamImportModal
        open={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={handleDetailUpdated}
      />
    </div>
  );
};

