import { useCallback, useEffect, useMemo, useState } from 'react';
import { X, Info, AlertTriangle, Loader2, Plus } from 'lucide-react';
import type { ExamResponseDto, ExamRequirementDto, ExamQuestionResponseDto, LessonResponse } from '../../../types';
import { examService } from '../../../services/examService';
import { metadataService } from '../../../services/metadataService';
import { getAssessmentTypeLabel } from '../../../constants/assessmentTypes';
import { QUESTION_TYPE_DETAIL_MAP } from '../../../constants/questionTypes';
import { Button } from '../../common/Button';
import { AddExamQuestionModal } from './AddExamQuestionModal';

interface ExamDetailsDrawerProps {
  examId: number | null;
  open: boolean;
  onClose: () => void;
  onUpdated?: () => void;
}

interface TopicGroup {
  topicId: number | null;
  topicName: string;
  requirements: ExamRequirementDto[];
  totals: {
    required: number;
    current: number;
    remaining: number;
  };
}

export const ExamDetailsDrawer: React.FC<ExamDetailsDrawerProps> = ({ examId, open, onClose, onUpdated }) => {
  const [exam, setExam] = useState<ExamResponseDto | null>(null);
  const [lessons, setLessons] = useState<LessonResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLessonsLoading, setIsLessonsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lessonError, setLessonError] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<LessonResponse | null>(null);
  const [selectedRequirements, setSelectedRequirements] = useState<ExamRequirementDto[]>([]);

  const getLevelStyle = (levelName?: string | null) => {
    const normalized = (levelName ?? '').toLowerCase();
    if (normalized.includes('nhận')) {
      return {
        background: 'bg-sky-50',
        border: 'border-sky-200',
        text: 'text-sky-700',
        badge: 'bg-sky-100 text-sky-700',
      };
    }
    if (normalized.includes('thông')) {
      return {
        background: 'bg-emerald-50',
        border: 'border-emerald-200',
        text: 'text-emerald-700',
        badge: 'bg-emerald-100 text-emerald-700',
      };
    }
    if (normalized.includes('cao')) {
      return {
        background: 'bg-rose-50',
        border: 'border-rose-200',
        text: 'text-rose-700',
        badge: 'bg-rose-100 text-rose-700',
      };
    }
    if (normalized.includes('vận')) {
      return {
        background: 'bg-amber-50',
        border: 'border-amber-200',
        text: 'text-amber-700',
        badge: 'bg-amber-100 text-amber-700',
      };
    }
    return {
      background: 'bg-gray-50',
      border: 'border-gray-200',
      text: 'text-gray-700',
      badge: 'bg-gray-100 text-gray-700',
    };
  };

  const getQuestionTypeLabel = (type?: string | null) => {
    if (!type) {
      return 'Không xác định';
    }
    return QUESTION_TYPE_DETAIL_MAP.get(type)?.displayName ?? type;
  };

  const loadExam = useCallback(async () => {
    if (!examId) {
      setExam(null);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await examService.getExamById(examId);
      setExam(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Không thể tải thông tin đề thi.';
      setError(message);
      setExam(null);
    } finally {
      setIsLoading(false);
    }
  }, [examId]);

  useEffect(() => {
    if (!open) {
      return;
    }
    void loadExam();
  }, [open, loadExam]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const fetchLessons = async () => {
      setIsLessonsLoading(true);
      setLessonError(null);
      try {
        const response = await metadataService.getLessons();
        setLessons(Array.isArray(response) ? response : []);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Không thể tải danh sách bài học.';
        setLessonError(message);
        setLessons([]);
      } finally {
        setIsLessonsLoading(false);
      }
    };
    void fetchLessons();
  }, [open]);

  const examGradeId = exam?.gradeId ?? exam?.matrix?.gradeId ?? undefined;

  const lessonsByTopic = useMemo(() => {
    if (!examGradeId) {
      return new Map<number | null, LessonResponse[]>();
    }
    const filteredLessons = lessons.filter((lesson) => lesson.gradeId === examGradeId);
    const map = new Map<number | null, LessonResponse[]>();
    filteredLessons.forEach((lesson) => {
      const key = lesson.topicId ?? null;
      const existing = map.get(key) ?? [];
      existing.push(lesson);
      map.set(key, existing);
    });
    return map;
  }, [lessons, examGradeId]);

  const topicGroups = useMemo<TopicGroup[]>(() => {
    if (!exam?.requirements) {
      return [];
    }
    const map = new Map<number | null, TopicGroup>();
    exam.requirements.forEach((requirement) => {
      const key = requirement.topicId ?? null;
      const group = map.get(key) ?? {
        topicId: key,
        topicName: requirement.topicName ?? 'Chưa gán chủ đề',
        requirements: [],
        totals: { required: 0, current: 0, remaining: 0 },
      };
      group.requirements.push(requirement);
      const required = requirement.requiredQuantity ?? 0;
      const current = requirement.currentQuantity ?? 0;
      const remaining =
        requirement.remainingQuantity ?? Math.max(required - current, 0);
      group.totals.required += required;
      group.totals.current += current;
      group.totals.remaining += remaining;
      map.set(key, group);
    });
    return Array.from(map.values()).sort((a, b) => {
      if (a.topicId === null) return 1;
      if (b.topicId === null) return -1;
      return a.topicName.localeCompare(b.topicName, 'vi');
    });
  }, [exam?.requirements]);

  const examQuestions = useMemo(() => exam?.examQuestions ?? [], [exam]);

  const handleOpenAddQuestion = (lesson: LessonResponse, requirementList: ExamRequirementDto[]) => {
    if (!exam) {
      return;
    }
    setSelectedLesson(lesson);
    setSelectedRequirements(requirementList);
    setIsAddModalOpen(true);
  };

  const handleQuestionAdded = (result: ExamQuestionResponseDto) => {
    void loadExam().then(() => {
      if (onUpdated) {
        onUpdated();
      }
    });
  };

  const formatDateTime = (value?: string | null) => {
    if (!value) return '—';
    const dt = new Date(value);
    if (Number.isNaN(dt.getTime())) return '—';
    return dt.toLocaleString('vi-VN', { hour12: false });
  };

  if (!open) {
    return null;
  }

  const assessmentLabel = exam?.matrix?.assessmentType ?? exam?.matrix?.assessmentTypeLabel;
  const formattedAssessment = getAssessmentTypeLabel(assessmentLabel ?? undefined);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-gray-100 px-8 py-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">Chi tiết đề thi</h2>
            {exam && (
              <p className="mt-1 text-sm text-gray-600">
                {exam.name} • Khối {exam.gradeId ?? exam.matrix?.gradeId ?? '—'} • {formattedAssessment}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-6">
          {isLoading ? (
            <div className="flex h-64 flex-col items-center justify-center gap-2 text-sm text-gray-500">
              <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
              Đang tải thông tin đề thi...
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          ) : !exam ? (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-700">
              Không tìm thấy thông tin đề thi.
            </div>
          ) : (
            <>
              <section className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                      <Info className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Trạng thái</p>
                      <p className="mt-1 text-base font-semibold text-gray-900">
                        {exam.isActive ? 'Đủ câu hỏi (sẵn sàng)' : 'Đang hoàn thiện'}
                      </p>
                    </div>
                  </div>
                  <dl className="mt-4 space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <dt>Tổng câu hỏi yêu cầu</dt>
                      <dd>{topicGroups.reduce((sum, group) => sum + group.totals.required, 0)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Đã hoàn thành</dt>
                      <dd>{topicGroups.reduce((sum, group) => sum + group.totals.current, 0)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Còn thiếu</dt>
                      <dd className="font-medium text-orange-600">
                        {topicGroups.reduce((sum, group) => sum + group.totals.remaining, 0)}
                      </dd>
                    </div>
                  </dl>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <p className="text-sm text-gray-500">Thông tin hệ thống</p>
                  <dl className="mt-3 space-y-1 text-sm text-gray-700">
                    <div className="flex justify-between">
                      <dt>Ngày tạo</dt>
                      <dd>{formatDateTime(exam.createdAt)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Cập nhật lần cuối</dt>
                      <dd>{formatDateTime(exam.updatedAt)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Thời lượng</dt>
                      <dd>{exam.durationMinutes} phút</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Tổng điểm</dt>
                      <dd>{exam.totalPoints} điểm</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Lớp áp dụng</dt>
                      <dd>{exam.classroomName ?? 'Chưa gán lớp'}</dd>
                    </div>
                  </dl>
                </div>
              </section>

              <section className="mt-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Yêu cầu và bài học</h3>
                  {topicGroups.some((group) => group.totals.remaining > 0) ? null : (
                    <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                      <span>Đã hoàn thành toàn bộ yêu cầu</span>
                    </div>
                  )}
                </div>

                {isLessonsLoading && (
                  <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-700">
                    Đang tải danh sách bài học...
                  </div>
                )}
                {lessonError && (
                  <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-2 text-sm text-yellow-700">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      {lessonError}
                    </div>
                  </div>
                )}

                {topicGroups.length === 0 ? (
                  <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-6 text-center text-sm text-gray-600">
                    Đề thi chưa có yêu cầu nào từ ma trận. Hãy kiểm tra lại cấu hình ma trận nguồn.
                  </div>
                ) : (
                  topicGroups.map((group) => {
                    const topicLessons = lessonsByTopic.get(group.topicId ?? null) ?? [];
                    const availableRequirements = group.requirements.filter((requirement) => {
                      const remaining =
                        requirement.remainingQuantity ??
                        Math.max(
                          (requirement.requiredQuantity || 0) - (requirement.currentQuantity || 0),
                          0,
                        );
                      return remaining > 0;
                    });
                    const canAddQuestion = availableRequirements.length > 0;
                    return (
                      <div
                        key={group.topicId ?? 'no-topic'}
                        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                      >
                        <div className="flex flex-col gap-2 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <h4 className="text-base font-semibold text-gray-900">
                              Chủ đề: {group.topicName}
                            </h4>
                            <p className="text-xs text-gray-500">
                              Yêu cầu {group.totals.current}/{group.totals.required} • Còn thiếu{' '}
                              <span className="font-medium text-orange-600">
                                {group.totals.remaining}
                              </span>
                            </p>
                          </div>
                          <div className="grid gap-2 text-xs sm:grid-cols-2">
                            {group.requirements.map((requirement) => {
                              const remaining =
                                requirement.remainingQuantity ??
                                Math.max(
                                  (requirement.requiredQuantity || 0) -
                                    (requirement.currentQuantity || 0),
                                  0,
                                );
                              const style = getLevelStyle(requirement.levelName);
                              const levelLabel = requirement.levelName ?? 'Chưa rõ mức độ';
                              const questionTypeLabel = getQuestionTypeLabel(requirement.questionType);
                              const done = requirement.currentQuantity ?? 0;
                              const total = requirement.requiredQuantity ?? 0;
                              return (
                                <div
                                  key={requirement.id}
                                  className={`flex flex-col gap-2 rounded-xl border ${style.border} ${style.background} px-3 py-2 shadow-sm`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div>
                                      <p className={`text-[11px] font-semibold uppercase ${style.text}`}>
                                        Mức độ câu hỏi
                                      </p>
                                      <p className="text-sm font-semibold text-gray-900">{levelLabel}</p>
                                    </div>
                                    <span className="text-xs text-gray-600">
                                      {done}/{total} câu
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
                                    <span>Loại: {questionTypeLabel}</span>
                                    {remaining > 0 ? (
                                      <span
                                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}
                                      >
                                        Còn {remaining}
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                        Đã đủ
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="mt-4 rounded-xl border border-gray-100">
                          <table className="min-w-full divide-y divide-gray-100 text-sm text-gray-700">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">
                                  Bài học
                                </th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">
                                  Số câu đã gán
                                </th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">
                                  Hành động
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                              {topicLessons.length === 0 ? (
                                <tr>
                                  <td colSpan={3} className="px-4 py-4 text-center text-sm text-gray-500">
                                    Chưa có bài học nào thuộc chủ đề này. Vui lòng kiểm tra lại danh mục bài học.
                                  </td>
                                </tr>
                              ) : (
                                topicLessons.map((lesson) => {
                                  const questionCount = examQuestions.filter(
                                    (question) =>
                                      question.lessonId === lesson.id && question.isDeleted !== true,
                                  ).length;
                                  return (
                                    <tr key={lesson.id} className="hover:bg-gray-50 transition">
                                      <td className="px-4 py-3">
                                        <div className="font-medium text-gray-900">{lesson.lessonName}</div>
                                        <div className="text-xs text-gray-500">
                                          Thứ tự: {lesson.lessonOrder ?? '—'} • Tiết: {lesson.periodsAllocated ?? '—'}
                                        </div>
                                      </td>
                                      <td className="px-4 py-3">
                                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600">
                                          {questionCount} câu
                                        </span>
                                      </td>
                                      <td className="px-4 py-3">
                                        <Button
                                          onClick={() => handleOpenAddQuestion(lesson, group.requirements)}
                                          disabled={!canAddQuestion}
                                          className="flex items-center gap-2"
                                        >
                                          <Plus className="h-4 w-4" />
                                          Thêm câu hỏi
                                        </Button>
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })
                )}
              </section>
            </>
          )}
        </div>
      </div>

      {exam && (
        <AddExamQuestionModal
          open={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          exam={exam}
          lesson={selectedLesson}
          requirements={selectedRequirements}
          onAdded={handleQuestionAdded}
        />
      )}
    </div>
  );
};

