import { useCallback, useEffect, useMemo, useState } from 'react';
import { X, Search, Loader2 } from 'lucide-react';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { questionService, type PageResponse } from '../../../services/questionService';
import { examQuestionService } from '../../../services/examQuestionService';
import { QUESTION_TYPE_DETAIL_MAP } from '../../../constants/questionTypes';
import { formatQuestionText } from '../../../utils/questionUtils';
import type {
  ExamRequirementDto,
  ExamResponseDto,
  ExamQuestionRequestPayload,
  ExamQuestionResponseDto,
  Question,
  LessonResponse,
} from '../../../types';

interface AddExamQuestionModalProps {
  open: boolean;
  onClose: () => void;
  exam: ExamResponseDto;
  lesson: LessonResponse | null;
  requirements: ExamRequirementDto[];
  onAdded: (result: ExamQuestionResponseDto) => void;
}

const PAGE_SIZE = 10;

export const AddExamQuestionModal: React.FC<AddExamQuestionModalProps> = ({
  open,
  onClose,
  exam,
  lesson,
  requirements,
  onAdded,
}) => {
  const [selectedRequirementId, setSelectedRequirementId] = useState<number | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState('');
  const [pageMeta, setPageMeta] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const examQuestions = useMemo(
    () => exam.examQuestions?.filter((question) => question.isDeleted !== true) ?? [],
    [exam.examQuestions],
  );

  const requirementQuestionCounts = useMemo(() => {
    const map = new Map<number, number>();
    examQuestions.forEach((question) => {
      const requirementId = question.examRequirementId ?? question.requirementId ?? null;
      if (requirementId == null) return;
      map.set(requirementId, (map.get(requirementId) ?? 0) + 1);
    });
    return map;
  }, [examQuestions]);

  const existingQuestionIds = useMemo(() => {
    const set = new Set<number>();
    examQuestions.forEach((question) => {
      if (question.questionId != null) {
        set.add(question.questionId);
      }
    });
    return set;
  }, [examQuestions]);

  const summarizeRequirement = useCallback(
    (requirement: ExamRequirementDto) => {
      const total = requirement.requiredQuantity ?? 0;
      const counted = requirementQuestionCounts.get(requirement.id ?? 0) ?? 0;
      const rawDone = requirement.currentQuantity ?? counted;
      const done = Math.max(0, Math.min(rawDone > 0 ? rawDone : counted, total));
      const remainingExplicit = requirement.remainingQuantity;
      const remaining = Math.max(0, Math.min(remainingExplicit ?? total - done, total));
      const normalizedDone = remainingExplicit != null ? total - remaining : done;
      return { total, done: normalizedDone, remaining };
    },
    [requirementQuestionCounts],
  );

  const availableRequirements = useMemo(
    () =>
      requirements.filter((requirement) => {
        const { remaining } = summarizeRequirement(requirement);
        return remaining > 0;
      }),
    [requirements, summarizeRequirement],
  );

  const selectedRequirement = useMemo(() => {
    if (!selectedRequirementId) return null;
    return requirements.find((requirement) => requirement.id === selectedRequirementId) ?? null;
  }, [requirements, selectedRequirementId]);

  const selectedRequirementSummary = useMemo(
    () => (selectedRequirement ? summarizeRequirement(selectedRequirement) : null),
    [selectedRequirement, summarizeRequirement],
  );

  const examGradeId = exam.gradeId ?? exam.matrix?.gradeId ?? undefined;

  const resetState = useCallback(() => {
    setQuestions([]);
    setError(null);
    setKeyword('');
    setPageMeta({ page: 0, totalPages: 0, totalElements: 0 });
    setSelectedRequirementId(null);
  }, []);

  useEffect(() => {
    if (!open) {
      resetState();
      return;
    }

    if (availableRequirements.length > 0) {
      setSelectedRequirementId(availableRequirements[0].id);
    } else if (requirements.length > 0) {
      setSelectedRequirementId(requirements[0].id);
    }
  }, [open, availableRequirements, requirements, resetState]);

  const fetchQuestions = useCallback(
    async (page = 0) => {
      if (!open || !lesson || !selectedRequirement) {
        setQuestions([]);
        setPageMeta({ page: 0, totalPages: 0, totalElements: 0 });
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        const response = await questionService.searchQuestions({
          keyword,
          page,
          size: PAGE_SIZE,
          gradeId: examGradeId,
          topicId: selectedRequirement.topicId ?? undefined,
          lessonId: lesson.id,
          levelId: selectedRequirement.levelId ?? undefined,
          questionType: selectedRequirement.questionType ?? undefined,
        });

        if (response.data?.success && response.data.data) {
          const pageResponse = response.data.data as PageResponse<Question>;
          const filtered = (pageResponse.data ?? []).filter(
            (question) => !existingQuestionIds.has(question.questionId ?? -1),
          );
          setQuestions(filtered);
          setPageMeta({
            page: pageResponse.page ?? page,
            totalPages: pageResponse.totalPages ?? 0,
            totalElements: pageResponse.totalElements ?? 0,
          });
        } else {
          const message =
            response.data?.message ?? 'Không thể tải danh sách câu hỏi phù hợp với yêu cầu.';
          setError(message);
          setQuestions([]);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Đã xảy ra lỗi khi tải danh sách câu hỏi.';
        setError(message);
        setQuestions([]);
      } finally {
        setIsLoading(false);
      }
    },
    [open, lesson, selectedRequirement, keyword, examGradeId, existingQuestionIds],
  );

  useEffect(() => {
    if (open && selectedRequirement) {
      void fetchQuestions(0);
    }
  }, [open, selectedRequirement, fetchQuestions]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void fetchQuestions(0);
  };

  const handleAddQuestion = async (question: Question) => {
    if (!selectedRequirement || !lesson) return;

    const payload: ExamQuestionRequestPayload = {
      examId: exam.id,
      examRequirementId: selectedRequirement.id,
      questionId: question.questionId,
      lessonId: lesson.id,
    };

    setIsSubmitting(true);
    setError(null);
    try {
      const result = await examQuestionService.addQuestion(payload);
      onAdded(result);
      // reload questions to reflect remaining requirement and new list
      void fetchQuestions(pageMeta.page);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Không thể thêm câu hỏi vào đề thi. Vui lòng thử lại.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequirementChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newValue = Number(event.target.value);
    setSelectedRequirementId(Number.isNaN(newValue) ? null : newValue);
  };

  if (!open) {
    return null;
  }

  const renderRequirementOption = (requirement: ExamRequirementDto) => {
     const { remaining, total, done } = summarizeRequirement(requirement);
     const levelLabel = requirement.levelName ?? 'Chưa rõ mức độ';
    return `Mức độ ${levelLabel}: ${total} câu • Đã có ${done} • Còn ${remaining}`;
   };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative flex h-[80vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Thêm câu hỏi vào đề thi</h2>
            <p className="mt-1 text-sm text-gray-600">
              Chọn yêu cầu phù hợp và thêm câu hỏi cho bài học{' '}
              <span className="font-medium text-gray-900">{lesson?.lessonName ?? '—'}</span>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-4 border-b border-gray-200 px-6 py-4 sm:grid-cols-2">
          <div>
            <label htmlFor="requirement-select" className="text-sm font-medium text-gray-700">
              Yêu cầu từ ma trận
            </label>
            <select
              id="requirement-select"
              value={selectedRequirementId ?? ''}
              onChange={handleRequirementChange}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {requirements.length === 0 && <option value="">Không có yêu cầu nào</option>}
              {requirements.map((requirement) => (
                <option key={requirement.id} value={requirement.id}>
                  {renderRequirementOption(requirement)}
                </option>
              ))}
            </select>
            {selectedRequirement && selectedRequirementSummary && (
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs text-gray-600">
                <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                  <p className="font-semibold text-gray-900">Cần thêm</p>
                  <p className="mt-1 text-sm text-gray-700">{selectedRequirementSummary.total} câu</p>
                </div>
                <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                  <p className="font-semibold text-gray-900">Đã có</p>
                  <p className="mt-1 text-sm text-gray-700">{selectedRequirementSummary.done} câu</p>
                </div>
                <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                  <p className="font-semibold text-gray-900">Còn thiếu</p>
                  <p className="mt-1 text-sm text-gray-700">{selectedRequirementSummary.remaining} câu</p>
                </div>
              </div>
            )}
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Thông tin bài học</label>
            <div className="mt-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
              <div className="font-medium text-gray-900">{lesson?.lessonName ?? 'Chưa chọn bài học'}</div>
              <div className="mt-1 text-xs text-gray-500">
                Khối: {lesson?.gradeId ?? '—'} • Chủ đề: {lesson?.topicName ?? '—'}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 px-6 py-4">
          <form onSubmit={handleSearch} className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Input
                placeholder="Tìm kiếm câu hỏi theo từ khóa..."
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                className="w-full pl-10"
              />
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            </div>
            <Button type="submit" className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              Tìm kiếm
            </Button>
          </form>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="flex-1 overflow-hidden rounded-xl border border-gray-200">
            <div className="max-h-72 overflow-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Câu hỏi
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Phân loại
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {isLoading ? (
                    <tr>
                      <td colSpan={3} className="px-6 py-8 text-center text-sm text-gray-500">
                        <div className="flex flex-col items-center gap-2">
                          <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                          Đang tải danh sách câu hỏi...
                        </div>
                      </td>
                    </tr>
                  ) : questions.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-6 py-8 text-center text-sm text-gray-500">
                        Không tìm thấy câu hỏi phù hợp. Hãy điều chỉnh bộ lọc hoặc thêm câu hỏi mới vào ngân hàng.
                      </td>
                    </tr>
                  ) : (
                    questions.map((question) => {
                      const typeLabel =
                        QUESTION_TYPE_DETAIL_MAP.get(question.questionType)?.displayName ??
                        question.questionType;
                      const levelName = question.level?.name ?? question.levelName ?? '—';
                      return (
                        <tr key={question.questionId} className="hover:bg-gray-50 transition">
                          <td className="px-4 py-3">
                            <div className="text-sm font-medium text-gray-900">
                              {formatQuestionText(question.questionText)}
                            </div>
                            <div className="mt-1 text-xs text-gray-500 line-clamp-2">
                              {question.explanationText || '—'}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            <div>{typeLabel}</div>
                            <div className="text-xs text-gray-500">Mức độ: {levelName}</div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              onClick={() => handleAddQuestion(question)}
                              disabled={isSubmitting}
                              className="flex items-center gap-2"
                            >
                              Thêm
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            {pageMeta.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-600">
                <span>
                  Trang {pageMeta.page + 1}/{pageMeta.totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => fetchQuestions(Math.max(pageMeta.page - 1, 0))}
                    disabled={pageMeta.page === 0 || isLoading}
                    className="px-3 py-1 text-xs"
                  >
                    Trước
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      fetchQuestions(Math.min(pageMeta.page + 1, pageMeta.totalPages - 1))
                    }
                    disabled={pageMeta.page >= pageMeta.totalPages - 1 || isLoading}
                    className="px-3 py-1 text-xs"
                  >
                    Tiếp
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-6 py-3 text-right">
          <div className="text-xs text-gray-500">
            {selectedRequirementSummary
              ? `Đã có ${selectedRequirementSummary.done} / ${selectedRequirementSummary.total} câu`
              : 'Chọn một yêu cầu để thêm câu hỏi'}
          </div>
          <Button variant="outline" onClick={onClose} className="mr-2">
            Đóng
          </Button>
        </div>
      </div>
    </div>
  );
};

