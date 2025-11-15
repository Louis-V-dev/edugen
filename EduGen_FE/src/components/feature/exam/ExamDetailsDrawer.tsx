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

  const examQuestions = useMemo(
    () => exam?.examQuestions?.filter((question) => question.isDeleted !== true) ?? [],
    [exam?.examQuestions],
  );

  const requirementQuestionCounts = useMemo(() => {
    const map = new Map<number, number>();
    examQuestions.forEach((question) => {
      const requirementId = question.examRequirementId ?? null;
      if (requirementId == null) return;
      map.set(requirementId, (map.get(requirementId) ?? 0) + 1);
    });
    return map;
  }, [examQuestions]);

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

  const getSkillStyle = (skillName?: string | null) => {
    const normalized = (skillName ?? '').toLowerCase();
    if (normalized.includes('đọc')) {
      return {
        badge: 'bg-emerald-100 text-emerald-700',
      };
    }
    if (normalized.includes('nghe')) {
      return {
        badge: 'bg-cyan-100 text-cyan-700',
      };
    }
    if (normalized.includes('viết')) {
      return {
        badge: 'bg-indigo-100 text-indigo-700',
      };
    }
    if (normalized.includes('nói') || normalized.includes('speaking')) {
      return {
        badge: 'bg-pink-100 text-pink-700',
      };
    }
    return {
      badge: 'bg-slate-100 text-slate-600',
    };
  };

  const getQuestionTypeStyle = (type?: string | null) => {
    const normalized = (type ?? '').toLowerCase();
    if (normalized.includes('trắc')) {
      return {
        badge: 'bg-purple-100 text-purple-700',
      };
    }
    if (normalized.includes('tự luận') || normalized.includes('essay')) {
      return {
        badge: 'bg-amber-100 text-amber-700',
      };
    }
    if (normalized.includes('ghép đôi') || normalized.includes('matching')) {
      return {
        badge: 'bg-emerald-100 text-emerald-700',
      };
    }
    if (normalized.includes('điền từ')) {
      return {
        badge: 'bg-amber-100 text-amber-700',
      };
    }
    return {
      badge: 'bg-slate-100 text-slate-600',
    };
  };

  const statusStyles = {
    completed: 'inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700',
    missing:
      'inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700',
  } as const;

  const getRequirementProgress = useCallback(
    (requirement: ExamRequirementDto) => {
      const total = requirement.requiredQuantity ?? 0;
      const countedFromQuestions = requirementQuestionCounts.get(requirement.id ?? 0) ?? 0;
      const rawCurrent = requirement.currentQuantity ?? countedFromQuestions;
      const done = Math.max(0, Math.min(rawCurrent > 0 ? rawCurrent : countedFromQuestions, total));
      const remaining = Math.max(total - done, 0);
      return { total, done, remaining };
    },
    [requirementQuestionCounts],
  );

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

  const examGradeId = exam?.gradeId ?? exam?.matrix?.gradeId ?? undefined;

  useEffect(() => {
    if (!open) {
      return;
    }
    const fetchLessons = async () => {
      setIsLessonsLoading(true);
      setLessonError(null);
      try {
        // Fetch lessons filtered by exam's gradeId from backend
        const response = await metadataService.getLessons(examGradeId);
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
  }, [open, examGradeId]);

  const lessonsByTopic = useMemo(() => {
    if (!examGradeId) {
      return new Map<number | null, LessonResponse[]>();
    }
    // Lessons are already filtered by gradeId from backend, no need to filter again
    const filteredLessons = lessons;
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
      const progress = getRequirementProgress(requirement);
      group.totals.required += progress.total;
      group.totals.current += progress.done;
      group.totals.remaining += progress.remaining;
      map.set(key, group);
    });
    return Array.from(map.values()).sort((a, b) => {
      if (a.topicId === null) return 1;
      if (b.topicId === null) return -1;
      return a.topicName.localeCompare(b.topicName, 'vi');
    });
  }, [exam?.requirements]);

  const handleOpenAddQuestion = (lesson: LessonResponse, requirementList: ExamRequirementDto[]) => {
    if (!exam || requirementList.length === 0) {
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
              <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <p className="text-sm text-gray-500">Thiết lập truy cập</p>
                  <dl className="mt-3 space-y-2 text-sm text-gray-700">
                    <div className="flex justify-between">
                      <dt>Mật khẩu truy cập</dt>
                      <dd>{exam.password ? 'Đã thiết lập' : 'Không yêu cầu'}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Khung thời gian</dt>
                      <dd className="text-right">
                        {exam.alwaysOpen
                          ? 'Mở xuyên suốt'
                          : `${formatDateTime(exam.startTime)} → ${formatDateTime(exam.endTime)}`}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Xáo trộn câu hỏi</dt>
                      <dd>{exam.shuffleQuestions ? 'Có' : 'Không'}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Xáo trộn đáp án</dt>
                      <dd>{exam.shuffleAnswers ? 'Có' : 'Không'}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Xem đáp án sau khi nộp</dt>
                      <dd>{exam.allowReviewAnswers ? 'Cho phép' : 'Không cho phép'}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Xem điểm ngay</dt>
                      <dd>{exam.allowInstantResult ? 'Cho phép' : 'Không cho phép'}</dd>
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
                    const topicLessonsRaw = lessonsByTopic.get(group.topicId ?? null) ?? [];
                    const hasRequirementWithoutLessonFilter = group.requirements.some(
                      (requirement) => !requirement.lessonIds || requirement.lessonIds.length === 0,
                    );
                    const lessonIdSet = new Set<number>();
                    group.requirements.forEach((requirement) => {
                      (requirement.lessonIds ?? []).forEach((lessonId) => {
                        if (typeof lessonId === 'number') {
                          lessonIdSet.add(lessonId);
                        }
                      });
                    });
                    const configuredLessonNames = Array.from(
                      new Set(
                        group.requirements.flatMap((requirement) => requirement.lessonNames ?? []),
                      ),
                    );
                    const topicLessons = topicLessonsRaw.filter(
                      (lesson) =>
                        hasRequirementWithoutLessonFilter ||
                        lessonIdSet.size === 0 ||
                        lessonIdSet.has(lesson.id),
                    );
                    return (
                      <div
                        key={group.topicId ?? 'no-topic'}
                        className="relative overflow-hidden rounded-3xl border border-emerald-100/70 bg-white/90 p-6 shadow-sm shadow-emerald-100/40 backdrop-blur"
                      >
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-50/40 via-transparent to-sky-50/30" />
                        <div className="relative space-y-6">
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                              <h4 className="text-base font-semibold text-gray-900">Chủ đề: {group.topicName}</h4>
                              <p className="mt-1 text-xs text-gray-500">
                                Yêu cầu {group.totals.current}/{group.totals.required} • Còn thiếu{' '}
                                <span className="font-semibold text-orange-600">{group.totals.remaining}</span>
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-2 text-xs font-medium">
                              <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
                                Tổng yêu cầu: {group.totals.required}
                              </span>
                              <span className="inline-flex items-center rounded-full bg-sky-100 px-3 py-1 text-sky-700">
                                Đã hoàn thành: {group.totals.current}
                              </span>
                              <span
                                className={`inline-flex items-center rounded-full px-3 py-1 ${
                                  group.totals.remaining > 0
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-emerald-100 text-emerald-700'
                                }`}
                              >
                                Còn thiếu: {group.totals.remaining}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                                Yêu cầu chi tiết
                              </p>
                              {lessonIdSet.size > 0 && (
                                <span className="text-[11px] text-gray-500">
                                  Ràng buộc bài học: {configuredLessonNames.join(', ') || 'Theo chủ đề'}
                                </span>
                              )}
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                              {group.requirements.map((requirement) => {
                                const progress = getRequirementProgress(requirement);
                                const remaining = progress.remaining;
                                const style = getLevelStyle(requirement.levelName);
                                const levelLabel = requirement.levelName ?? 'Chưa rõ mức độ';
                                const questionTypeLabel = getQuestionTypeLabel(requirement.questionType);
                                const { done, total } = progress;
                                const lessonLabel =
                                  requirement.lessonNames && requirement.lessonNames.length > 0
                                    ? requirement.lessonNames.join(', ')
                                    : 'Áp dụng toàn bộ bài học trong chủ đề';
                                const skillStyle = getSkillStyle(requirement.skillName);
                                const questionTypeStyle = getQuestionTypeStyle(requirement.questionType);
                                return (
                                  <div
                                    key={requirement.id}
                                    className={`relative flex flex-col gap-3 rounded-2xl border ${style.border} bg-white/95 p-4 shadow-sm ring-1 ring-inset ring-white/60`}
                                  >
                                    <div className="flex items-start justify-between gap-3">
                                      <div>
                                        <span className={`text-[11px] font-semibold uppercase ${style.text}`}>
                                          Mức độ
                                        </span>
                                        <p className="mt-1 text-sm font-semibold text-gray-900">{levelLabel}</p>
                                      </div>
                                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                                        {done}/{total} câu
                                      </span>
                                    </div>
                                    <div className="flex flex-wrap gap-2 text-[11px] text-gray-600">
                                      {requirement.skillName ? (
                                        <span
                                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-medium ${skillStyle.badge}`}
                                        >
                                          {requirement.skillName}
                                        </span>
                                      ) : null}
                                      <span
                                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-medium ${questionTypeStyle.badge}`}
                                      >
                                        {questionTypeLabel}
                                      </span>
                                    </div>
                                    <div className="text-xs text-gray-600">
                                      <span className="font-medium text-gray-900">Bài học: </span>
                                      {lessonLabel}
                                    </div>
                                    <div className="flex items-center justify-between">
                                      {remaining > 0 ? (
                                        <span className={statusStyles.missing}>Còn thiếu {remaining}</span>
                                      ) : (
                                        <span className={statusStyles.completed}>Đã đủ yêu cầu</span>
                                      )}
                                      <span className="text-[11px] text-gray-400">Mã yêu cầu: #{requirement.id}</span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                              <p className="text-sm font-semibold text-gray-900">Danh sách bài học liên quan</p>
                              <p className="text-xs text-gray-500">
                                {topicLessons.length} bài học phù hợp với yêu cầu của chủ đề này.
                              </p>
                            </div>
                            {topicLessons.length === 0 ? (
                              <div className="rounded-2xl border border-dashed border-gray-200 bg-white/80 px-4 py-5 text-sm text-gray-500">
                                {lessonIdSet.size > 0 ? (
                                  <span>
                                    Các bài học đã cấu hình cho đề thi:{' '}
                                    <span className="font-medium text-gray-900">
                                      {configuredLessonNames.length > 0
                                        ? configuredLessonNames.join(', ')
                                        : Array.from(lessonIdSet)
                                            .map((id) => `#${id}`)
                                            .join(', ')}
                                    </span>
                                    . Vui lòng kiểm tra danh sách bài học thuộc chủ đề này.
                                  </span>
                                ) : (
                                  'Chưa có bài học nào thuộc chủ đề này. Vui lòng kiểm tra lại danh mục bài học.'
                                )}
                              </div>
                            ) : (
                              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                {topicLessons.map((lesson) => {
                                  const lessonQuestions = examQuestions.filter(
                                    (question) => question.lessonId === lesson.id,
                                  );
                                  const questionCount = lessonQuestions.length;
                                  const requirementsForLesson = group.requirements.filter((requirement) => {
                                    const { remaining } = getRequirementProgress(requirement);
                                    if (remaining <= 0) {
                                      return false;
                                    }
                                    if (!requirement.lessonIds || requirement.lessonIds.length === 0) {
                                      return true;
                                    }
                                    return requirement.lessonIds.includes(lesson.id);
                                  });
                                  const canAddQuestion = requirementsForLesson.length > 0;
                                  return (
                                    <div
                                      key={lesson.id}
                                      className="flex h-full flex-col justify-between rounded-2xl border border-gray-100 bg-white/95 p-4 shadow-sm"
                                    >
                                      <div className="space-y-3">
                                        <div className="flex items-start justify-between gap-2">
                                          <div>
                                            <p className="text-sm font-semibold text-gray-900">{lesson.lessonName}</p>
                                            <p className="text-xs text-gray-500">
                                              Thứ tự: {lesson.lessonOrder ?? '—'} • Tiết: {lesson.periodsAllocated ?? '—'}
                                            </p>
                                          </div>
                                          <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-600">
                                            {questionCount} câu
                                          </span>
                                        </div>
                                        <div className="space-y-2">
                                          {lessonQuestions.length === 0 ? (
                                            <p className="text-xs text-gray-400">
                                              Chưa có câu hỏi nào được gán cho bài học này.
                                            </p>
                                          ) : (
                                            <ul className="space-y-2 text-xs text-gray-600">
                                              {lessonQuestions.map((question) => {
                                                const requirement = group.requirements.find(
                                                  (item) => item.id === (question.examRequirementId ?? -1),
                                                );
                                                const questionTypeLabel = question.questionType
                                                  ? QUESTION_TYPE_DETAIL_MAP.get(question.questionType)?.displayName ?? question.questionType
                                                  : '—';
                                                const levelLabel = question.levelName ?? question.level?.name ?? requirement?.levelName ?? '—';
                                                return (
                                                  <li
                                                    key={question.id ?? `${question.questionId}-${lesson.id}`}
                                                    className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2"
                                                  >
                                                    <p className="line-clamp-2 font-medium text-gray-800">
                                                      {question.questionText}
                                                    </p>
                                                    <div className="mt-1 flex flex-wrap gap-2 text-[11px]">
                                                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-slate-600">
                                                        Mức độ: {levelLabel}
                                                      </span>
                                                      <span className="rounded-full bg-sky-200 px-2 py-0.5 text-sky-700">
                                                        Loại: {questionTypeLabel}
                                                      </span>
                                                      {requirement ? (
                                                        <span className="rounded-full bg-emerald-200 px-2 py-0.5 text-emerald-700">
                                                          Yêu cầu #{requirement.id}
                                                        </span>
                                                      ) : null}
                                                    </div>
                                                  </li>
                                                );
                                              })}
                                            </ul>
                                          )}
                                        </div>
                                      </div>
                                      <div className="mt-3 flex flex-col gap-2">
                                        <Button
                                          onClick={() => handleOpenAddQuestion(lesson, requirementsForLesson)}
                                          disabled={!canAddQuestion}
                                          className="flex items-center justify-center gap-2"
                                        >
                                          <Plus className="h-4 w-4" /> Thêm câu hỏi
                                        </Button>
                                        {!canAddQuestion && (
                                          <p className="text-[11px] text-gray-400">Đã đủ số câu hỏi cho bài học này</p>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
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

