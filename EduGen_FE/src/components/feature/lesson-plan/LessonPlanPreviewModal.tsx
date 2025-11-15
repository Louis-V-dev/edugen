import { useState } from 'react';
import { X, Clock, Users, CheckCircle, ListChecks, Download } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { lessonPlanService } from '../../../services/lessonPlanService';
import { notify } from '../../../components/common/Toast';
import type { LessonPlan } from '../../../types';

interface LessonPlanPreviewModalProps {
  open: boolean;
  lessonPlan: LessonPlan | null;
  onClose: () => void;
}

const formatDateTime = (value: string) => {
  try {
    return new Date(value).toLocaleString('vi-VN');
  } catch (error) {
    return value;
  }
};

const translateStatus = (status: LessonPlan['status']) => {
  switch (status) {
    case 'draft':
      return { label: 'Bản nháp', color: 'bg-yellow-100 text-yellow-800' };
    case 'published':
      return { label: 'Đã xuất bản', color: 'bg-green-100 text-green-700' };
    case 'archived':
      return { label: 'Đã lưu trữ', color: 'bg-gray-200 text-gray-700' };
    default:
      return { label: status, color: 'bg-gray-100 text-gray-700' };
  }
};

export const LessonPlanPreviewModal = ({ open, lessonPlan, onClose }: LessonPlanPreviewModalProps) => {
  const [isExporting, setIsExporting] = useState(false);

  if (!open || !lessonPlan) {
    return null;
  }

  const handleExportPdf = async () => {
    if (!lessonPlan.id) {
      notify.error('Không tìm thấy ID giáo án');
      return;
    }

    setIsExporting(true);
    try {
      const blob = await lessonPlanService.exportToPdf(lessonPlan.id);
      
      // Kiểm tra blob có hợp lệ không
      if (!blob || blob.size === 0) {
        throw new Error('File PDF rỗng hoặc không hợp lệ');
      }

      // Kiểm tra nếu response là error (thường là JSON error được trả về dưới dạng blob)
      if (blob.type === 'application/json' || blob.type === 'text/plain') {
        const text = await blob.text();
        try {
          const errorData = JSON.parse(text);
          throw new Error(errorData.message || errorData.error || 'Xuất PDF thất bại');
        } catch {
          throw new Error('Xuất PDF thất bại');
        }
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `giao-an-${lessonPlan.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      notify.success('Xuất PDF thành công');
    } catch (error: any) {
      console.error('Error exporting PDF:', error);
      const errorMessage = error?.message || error?.response?.data?.message || 'Xuất PDF thất bại';
      notify.error(errorMessage);
    } finally {
      setIsExporting(false);
    }
  };

  const status = translateStatus(lessonPlan.status);
  const subjectLabel = 'Ngữ văn';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-sm">
      <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-xl max-h-[90vh] overflow-hidden">
        <div className="flex items-start justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-1">{lessonPlan.title}</h2>
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
              <span>Môn học: <strong className="text-gray-700">{subjectLabel}</strong></span>
              <span>•</span>
              <span>Khối: <strong className="text-gray-700">{lessonPlan.grade ?? '—'}</strong></span>
              {lessonPlan.lesson && (
                <>
                  <span>•</span>
                  <span>Bài: <strong className="text-gray-700">{lessonPlan.lesson}</strong></span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportPdf}
              disabled={isExporting}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              {isExporting ? 'Đang xuất...' : 'Xuất PDF'}
            </Button>
            <button className="p-2 rounded-full hover:bg-gray-100 text-gray-500" onClick={onClose} type="button">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto max-h-[76vh] px-6 py-6 space-y-6">
          <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3">
              <div className={`px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>{status.label}</div>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3">
              <Clock className="h-5 w-5 text-primary-600" />
              <div>
                <p className="text-sm text-gray-500">Thời lượng</p>
                <p className="text-base font-semibold text-gray-900">{lessonPlan.duration ?? '—'} phút</p>
              </div>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3">
              <Users className="h-5 w-5 text-primary-600" />
              <div>
                <p className="text-sm text-gray-500">Sĩ số</p>
                <p className="text-base font-semibold text-gray-900">{lessonPlan.students ?? '—'} học sinh</p>
              </div>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <p className="text-sm text-gray-500">Người tạo</p>
              <p className="text-base font-semibold text-gray-900">{lessonPlan.createdBy ?? '—'}</p>
              <p className="mt-1 text-xs text-gray-500">Tạo lúc: {formatDateTime(lessonPlan.createdAt)}</p>
            </div>
          </section>

          {lessonPlan.objectives.length > 0 && (
            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Mục tiêu học tập</h3>
              <ul className="space-y-2">
                {lessonPlan.objectives.map((objective, index) => (
                  <li key={index} className="flex items-start gap-2 text-gray-700">
                    <CheckCircle className="h-4 w-4 text-primary-600 mt-1" />
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {lessonPlan.materials.length > 0 && (
            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Tài liệu & Dụng cụ</h3>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                {lessonPlan.materials.map((material, index) => (
                  <li key={index}>{material}</li>
                ))}
              </ul>
            </section>
          )}

          {lessonPlan.activities.length > 0 && (
            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Kịch bản hoạt động</h3>
              <div className="space-y-3">
                {lessonPlan.activities
                  .slice()
                  .sort((a, b) => a.order - b.order)
                  .map((activity, index) => (
                    <div key={activity.uid ?? index} className="border border-gray-200 rounded-lg p-4 bg-white">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="text-sm text-gray-500">Hoạt động #{index + 1}</div>
                        <span className="text-xs font-medium px-2 py-1 rounded-full bg-primary-50 text-primary-700">
                          {activity.type.replace('_', ' ')}
                        </span>
                      </div>
                      <h4 className="text-base font-semibold text-gray-900 mb-1">{activity.title}</h4>
                      {activity.description && <p className="text-sm text-gray-600 mb-2">{activity.description}</p>}
                      <div className="text-xs text-gray-500">Thời lượng dự kiến: {activity.duration ?? '—'} phút</div>
                    </div>
                  ))}
              </div>
            </section>
          )}

          {lessonPlan.assessment?.type && (
            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Đánh giá</h3>
              <div className="border border-gray-200 rounded-lg p-4 bg-white">
                <div className="flex items-center gap-2 mb-3">
                  <ListChecks className="h-5 w-5 text-primary-600" />
                  <span className="text-sm text-gray-600">Hình thức: <strong className="text-gray-900">{lessonPlan.assessment.type === 'formative' ? 'Định kỳ' : 'Tổng kết'}</strong></span>
                  {lessonPlan.assessment.points !== null && (
                    <span className="text-sm text-gray-600">• Điểm tối đa: <strong className="text-gray-900">{lessonPlan.assessment.points}</strong></span>
                  )}
                </div>
                {lessonPlan.assessment.questions.length > 0 && (
                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">Danh sách câu hỏi</p>
                    <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                      {lessonPlan.assessment.questions.map((question, index) => (
                        <li key={index}>{question}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {lessonPlan.assessment.criteria.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Tiêu chí đánh giá</p>
                    <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                      {lessonPlan.assessment.criteria.map((criteria, index) => (
                        <li key={index}>{criteria}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

