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

interface SkillGroup {
  skillId: number | null;
  skillName: string;
  requirements: ExamRequirementDto[];
  lessons: LessonResponse[];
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
  }, [exam?.requirements, getRequirementProgress]);

  // Nhóm theo skill (Đọc/Viết)
  const skillGroups = useMemo<SkillGroup[]>(() => {
    if (!exam?.requirements) {
      return [];
    }

    const skillMap = new Map<number | null, SkillGroup>();
    const allLessonIds = new Set<number>();

    // Nhóm requirements theo skill
    exam.requirements.forEach((requirement) => {
      const skillId = requirement.skillId ?? null;
      const skillName = requirement.skillName ?? 'Chưa xác định kỹ năng';
      
      let group = skillMap.get(skillId);
      if (!group) {
        group = {
          skillId,
          skillName,
          requirements: [],
          lessons: [],
          totals: { required: 0, current: 0, remaining: 0 },
        };
        skillMap.set(skillId, group);
      }

      group.requirements.push(requirement);
      const progress = getRequirementProgress(requirement);
      group.totals.required += progress.total;
      group.totals.current += progress.done;
      group.totals.remaining += progress.remaining;

      // Thu thập lesson IDs từ requirements
      (requirement.lessonIds ?? []).forEach((lessonId) => {
        if (typeof lessonId === 'number') {
          allLessonIds.add(lessonId);
        }
      });
    });

    // Gán lessons cho mỗi skill group
    skillMap.forEach((group) => {
      const skillLessonIds = new Set<number>();
      group.requirements.forEach((req) => {
        (req.lessonIds ?? []).forEach((lessonId) => {
          if (typeof lessonId === 'number') {
            skillLessonIds.add(lessonId);
          }
        });
      });

      // Lọc lessons theo skill
      group.lessons = lessons.filter((lesson) => {
        // Nếu requirement có lessonIds cụ thể, chỉ lấy những lesson đó
        if (skillLessonIds.size > 0) {
          return skillLessonIds.has(lesson.id);
        }
        // Nếu không có lessonIds cụ thể, lấy tất cả lessons của topic
        return group.requirements.some((req) => {
          const topicLessons = lessonsByTopic.get(req.topicId ?? null) ?? [];
          return topicLessons.some((l) => l.id === lesson.id);
        });
      });

      // Sắp xếp lessons theo lessonOrder
      group.lessons.sort((a, b) => {
        const orderA = a.lessonOrder ?? 0;
        const orderB = b.lessonOrder ?? 0;
        return orderA - orderB;
      });
    });

    // Sắp xếp skill groups: Đọc trước, Viết sau
    return Array.from(skillMap.values()).sort((a, b) => {
      const aName = (a.skillName ?? '').toLowerCase();
      const bName = (b.skillName ?? '').toLowerCase();
      if (aName.includes('đọc')) return -1;
      if (bName.includes('đọc')) return 1;
      if (aName.includes('viết')) return -1;
      if (bName.includes('viết')) return 1;
      return aName.localeCompare(bName, 'vi');
    });
  }, [exam?.requirements, lessons, lessonsByTopic, getRequirementProgress]);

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
                    <div className="flex justify-between">
                      <dt>Số lần làm bài tối đa</dt>
                      <dd>
                        {exam.maxAttempts != null && exam.maxAttempts > 0
                          ? `${exam.maxAttempts} lần`
                          : 'Không giới hạn'}
                      </dd>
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

              <section className="mt-8 space-y-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Yêu cầu và bài học</h3>
                  {skillGroups.length > 0 && skillGroups.every((group) => group.totals.remaining === 0) ? (
                    <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                      <span>Đã hoàn thành toàn bộ yêu cầu</span>
                    </div>
                  ) : null}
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

                {skillGroups.length === 0 ? (
                  <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-6 text-center text-sm text-gray-600">
                    {exam.requirements && exam.requirements.length > 0
                      ? isLessonsLoading
                        ? 'Đang tải danh sách bài học...'
                        : 'Đề thi chưa có yêu cầu nào từ ma trận hoặc chưa có bài học liên quan. Hãy kiểm tra lại cấu hình ma trận nguồn.'
                      : 'Đề thi chưa có yêu cầu nào từ ma trận. Hãy kiểm tra lại cấu hình ma trận nguồn.'}
                  </div>
                ) : (
                  skillGroups.map((skillGroup) => {
                    const skillStyle = getSkillStyle(skillGroup.skillName);
                    const isReading = (skillGroup.skillName ?? '').toLowerCase().includes('đọc');
                    const isWriting = (skillGroup.skillName ?? '').toLowerCase().includes('viết');
                    
                    // Màu sắc theo skill
                    const skillColors = isReading
                      ? {
                          bg: 'bg-emerald-50',
                          border: 'border-emerald-200',
                          headerBg: 'bg-emerald-100',
                          headerText: 'text-emerald-900',
                          badge: 'bg-emerald-100 text-emerald-700',
                        }
                      : isWriting
                        ? {
                            bg: 'bg-indigo-50',
                            border: 'border-indigo-200',
                            headerBg: 'bg-indigo-100',
                            headerText: 'text-indigo-900',
                            badge: 'bg-indigo-100 text-indigo-700',
                          }
                        : {
                            bg: 'bg-slate-50',
                            border: 'border-slate-200',
                            headerBg: 'bg-slate-100',
                            headerText: 'text-slate-900',
                            badge: 'bg-slate-100 text-slate-700',
                          };

                    return (
                      <div
                        key={skillGroup.skillId ?? 'no-skill'}
                        className={`relative overflow-hidden rounded-3xl border-2 ${skillColors.border} ${skillColors.bg} shadow-lg`}
                      >
                        {/* Header */}
                        <div className={`${skillColors.headerBg} px-6 py-4`}>
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <h4 className={`text-lg font-bold ${skillColors.headerText}`}>
                                {skillGroup.skillName}
                              </h4>
                              <p className="mt-1 text-sm text-gray-600">
                                Yêu cầu: {skillGroup.totals.current}/{skillGroup.totals.required} câu
                                {skillGroup.totals.remaining > 0 && (
                                  <span className="ml-2 font-semibold text-orange-600">
                                    • Còn thiếu: {skillGroup.totals.remaining}
                                  </span>
                                )}
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-2 text-xs font-medium">
                              <span className={`inline-flex items-center rounded-full px-3 py-1 ${skillColors.badge}`}>
                                {skillGroup.requirements.length} yêu cầu
                              </span>
                              <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-gray-700">
                                {skillGroup.lessons.length} bài học
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="p-6 space-y-6">
                          {/* Yêu cầu chi tiết */}
                          {skillGroup.requirements.length > 0 && (
                            <div className="space-y-3">
                              <h5 className="text-sm font-semibold text-gray-900">Yêu cầu chi tiết</h5>
                              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {skillGroup.requirements.map((requirement) => {
                                  const progress = getRequirementProgress(requirement);
                                  const remaining = progress.remaining;
                                  const style = getLevelStyle(requirement.levelName);
                                  const levelLabel = requirement.levelName ?? 'Chưa rõ mức độ';
                                  const questionTypeLabel = getQuestionTypeLabel(requirement.questionType);
                                  const { done, total } = progress;
                                  const questionTypeStyle = getQuestionTypeStyle(requirement.questionType);
                                  return (
                                    <div
                                      key={requirement.id}
                                      className={`relative flex flex-col gap-2 rounded-xl border ${style.border} bg-white p-3 shadow-sm`}
                                    >
                                      <div className="flex items-start justify-between gap-2">
                                        <div className="flex-1">
                                          <span className={`text-[10px] font-semibold uppercase ${style.text}`}>
                                            {levelLabel}
                                          </span>
                                          <p className="mt-1 text-xs font-medium text-gray-900">{questionTypeLabel}</p>
                                        </div>
                                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                          {done}/{total}
                                        </span>
                                      </div>
                                      <div className="flex items-center justify-between">
                                        {remaining > 0 ? (
                                          <span className={statusStyles.missing}>Còn {remaining}</span>
                                        ) : (
                                          <span className={statusStyles.completed}>Đủ</span>
                                        )}
                                        <span className="text-[10px] text-gray-400">#{requirement.id}</span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Danh sách bài học */}
                          {skillGroup.lessons.length > 0 && (
                            <div className="space-y-4">
                              <h5 className="text-sm font-semibold text-gray-900">Bài học và câu hỏi</h5>
                              <div className="space-y-4">
                                {skillGroup.lessons.map((lesson) => {
                                  const lessonQuestions = examQuestions.filter(
                                    (question) => question.lessonId === lesson.id,
                                  );
                                  const questionCount = lessonQuestions.length;
                                  const requirementsForLesson = skillGroup.requirements.filter((requirement) => {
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
                                      className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                                    >
                                      {/* Lesson Header */}
                                      <div className="flex items-start justify-between gap-3 mb-4 pb-4 border-b border-gray-100">
                                        <div className="flex-1">
                                          <h6 className="text-base font-semibold text-gray-900">{lesson.lessonName}</h6>
                                          <p className="mt-1 text-xs text-gray-500">
                                            Thứ tự: {lesson.lessonOrder ?? '—'} • Tiết: {lesson.periodsAllocated ?? '—'}
                                          </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                            {questionCount} câu hỏi
                                          </span>
                                          <Button
                                            onClick={() => handleOpenAddQuestion(lesson, requirementsForLesson)}
                                            disabled={!canAddQuestion}
                                            size="sm"
                                            className="flex items-center gap-1.5"
                                          >
                                            <Plus className="h-3.5 w-3.5" /> Thêm
                                          </Button>
                                        </div>
                                      </div>

                                      {/* Questions List */}
                                      {lessonQuestions.length === 0 ? (
                                        <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-center text-xs text-gray-500">
                                          Chưa có câu hỏi nào được gán cho bài học này.
                                        </div>
                                      ) : (
                                        <div className="space-y-2">
                                          {lessonQuestions.map((question, idx) => {
                                            const requirement = skillGroup.requirements.find(
                                              (item) => item.id === (question.examRequirementId ?? -1),
                                            );
                                            const questionTypeLabel = question.questionType
                                              ? QUESTION_TYPE_DETAIL_MAP.get(question.questionType)?.displayName ??
                                                question.questionType
                                              : '—';
                                            const levelLabel =
                                              question.levelName ??
                                              (question as any).level?.name ??
                                              requirement?.levelName ??
                                              '—';
                                            return (
                                              <div
                                                key={question.id ?? `${question.questionId}-${lesson.id}`}
                                                className="flex gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3 hover:bg-gray-100 transition-colors"
                                              >
                                                <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
                                                  {idx + 1}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                  <p className="text-sm font-medium text-gray-900 line-clamp-2">
                                                    {question.questionText}
                                                  </p>
                                                  <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
                                                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-slate-700 font-medium">
                                                      {levelLabel}
                                                    </span>
                                                    <span className="rounded-full bg-sky-200 px-2 py-0.5 text-sky-700 font-medium">
                                                      {questionTypeLabel}
                                                    </span>
                                                    {requirement && (
                                                      <span className="rounded-full bg-emerald-200 px-2 py-0.5 text-emerald-700 font-medium">
                                                        Yêu cầu #{requirement.id}
                                                      </span>
                                                    )}
                                                  </div>
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {skillGroup.lessons.length === 0 && !isLessonsLoading && (
                            <div className="rounded-lg border border-dashed border-gray-300 bg-white/50 px-4 py-6 text-center text-sm text-gray-500">
                              {lessons.length === 0
                                ? 'Chưa có bài học nào trong hệ thống cho khối lớp này.'
                                : 'Chưa có bài học nào được gán cho kỹ năng này.'}
                            </div>
                          )}
                          {skillGroup.lessons.length === 0 && isLessonsLoading && (
                            <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-6 text-center text-sm text-blue-700">
                              Đang tải danh sách bài học...
                            </div>
                          )}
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

