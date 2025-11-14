import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { X, Search, RefreshCcw, BookOpen, Eye } from 'lucide-react';
import { Button } from '../../common/Button';
import { QuestionDetailModal } from '../../common/QuestionDetailModal';
import type { Question } from '../../../types';
import { questionService, type PageResponse } from '../../../services/questionService';
import { formatQuestionText } from '../../../utils/questionUtils';

interface QuestionBankPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  gradeId?: number | null;
  lessonId?: number | null;
  lessonName?: string;
  topicName?: string;
  onSelect?: (question: Question) => void;
}

interface PageMeta {
  page: number;
  totalPages: number;
  totalElements: number;
}

const PAGE_SIZE = 12;

export const QuestionBankPickerModal: React.FC<QuestionBankPickerModalProps> = ({
  isOpen,
  onClose,
  gradeId,
  lessonId,
  lessonName,
  topicName,
  onSelect,
}) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [pageMeta, setPageMeta] = useState<PageMeta>({ page: 0, totalPages: 0, totalElements: 0 });
  const [keyword, setKeyword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<number | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const canQuery = useMemo(() => Boolean(gradeId && lessonId), [gradeId, lessonId]);

  const resetState = useCallback(() => {
    setQuestions([]);
    setKeyword('');
    setError(null);
    setPageMeta({ page: 0, totalPages: 0, totalElements: 0 });
  }, []);

  const fetchQuestions = useCallback(
    async (page: number, append = false) => {
      if (!canQuery) {
        setQuestions([]);
        setPageMeta({ page: 0, totalPages: 0, totalElements: 0 });
        return;
      }

      if (page > 0 && append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const response = await questionService.searchQuestions({
          keyword: keyword.trim() || undefined,
          page,
          size: PAGE_SIZE,
          gradeId: gradeId ?? undefined,
          lessonId: lessonId ?? undefined,
        });

        if (response.data?.success && response.data.data) {
          const pageResponse = response.data.data as PageResponse<Question>;
          const data = pageResponse.data ?? [];
          setQuestions((prev) => (append ? [...prev, ...data] : data));
          setPageMeta({
            page: pageResponse.page ?? page,
            totalPages: pageResponse.totalPages ?? 0,
            totalElements: pageResponse.totalElements ?? data.length,
          });
        } else {
          const message =
            response.data?.message ?? 'Không thể tải danh sách câu hỏi phù hợp với bài học này.';
          setQuestions([]);
          setError(message);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Đã xảy ra lỗi khi tải danh sách câu hỏi.';
        setQuestions([]);
        setError(message);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [canQuery, gradeId, lessonId, keyword],
  );

  useEffect(() => {
    if (!isOpen) {
      resetState();
      return;
    }

    void fetchQuestions(0, false);
  }, [isOpen, fetchQuestions, resetState]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void fetchQuestions(0, false);
  };

  const handleLoadMore = () => {
    if (pageMeta.page + 1 >= pageMeta.totalPages) {
      return;
    }
    void fetchQuestions(pageMeta.page + 1, true);
  };

  const handleOpenQuestionDetail = (questionId?: number) => {
    if (!questionId) {
      return;
    }
    setSelectedQuestionId(questionId);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedQuestionId(null);
  };

  const handleChooseQuestion = (question: Question) => {
    if (onSelect) {
      onSelect(question);
    }
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative flex h-[82vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Ngân hàng câu hỏi</h2>
            <p className="mt-1 text-sm text-gray-600">
              Hiển thị các câu hỏi hiện có cho bài học{' '}
              <span className="font-medium text-gray-900">{lessonName ?? 'Không xác định'}</span>{' '}
              {topicName ? (
                <>
                  thuộc chủ đề <span className="font-medium text-gray-900">{topicName}</span>
                </>
              ) : null}
              .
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

        <div className="border-b border-gray-200 px-6 py-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Tìm theo nội dung câu hỏi..."
                className="w-full rounded-lg border border-gray-300 pl-9 pr-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
              />
            </div>
            <div className="flex items-center gap-2">
              <Button type="submit" variant="primary" size="sm" loading={isLoading}>
                Tìm kiếm
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void fetchQuestions(0, false)}
                loading={isLoading}
              >
                <RefreshCcw className="mr-2 h-4 w-4" />Làm mới
              </Button>
            </div>
          </form>
          {!canQuery && (
            <p className="mt-3 text-xs text-orange-500">
              Không thể lọc câu hỏi vì thiếu thông tin khối lớp hoặc bài học. Vui lòng kiểm tra lại ma trận.
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-6 text-sm text-red-700">
              {error}
            </div>
          ) : isLoading && questions.length === 0 ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="h-20 animate-pulse rounded-lg bg-gray-100" />
              ))}
            </div>
          ) : questions.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-gray-300 bg-gray-50 py-12 text-center">
              <BookOpen className="h-10 w-10 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">Chưa có câu hỏi nào phù hợp</p>
                <p className="mt-1 text-xs text-gray-500">
                  Bạn có thể tạo câu hỏi mới cho bài học này bằng nút "Tạo câu hỏi" ngay tại màn hình tạo đề thi.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((question) => (
                <div
                  key={question.questionId}
                  className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-primary-300 hover:shadow-md"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-2">
                      <p className="text-sm text-gray-700">
                        {formatQuestionText(question.questionText ?? 'Nội dung câu hỏi chưa có')} 
                      </p>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                          {question.level?.name ?? 'Không rõ mức độ'}
                        </span>
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 font-medium text-blue-700">
                          {question.questionType ?? 'Không rõ loại'}
                        </span>
                        {question.lesson?.lessonName && (
                          <span className="rounded-full bg-purple-50 px-2.5 py-1 font-medium text-purple-700">
                            {question.lesson.lessonName}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenQuestionDetail(question.questionId)}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        Xem chi tiết
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => handleChooseQuestion(question)}
                      >
                        Chọn câu hỏi
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {questions.length > 0 && pageMeta.page + 1 < pageMeta.totalPages && (
          <div className="border-t border-gray-200 px-6 py-4">
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleLoadMore}
              loading={isLoadingMore}
              className="w-full sm:w-auto"
            >
              Tải thêm câu hỏi
            </Button>
          </div>
        )}
      </div>

      {/* Question Detail Modal */}
      <QuestionDetailModal
        isOpen={isDetailModalOpen}
        onClose={handleCloseDetailModal}
        questionId={selectedQuestionId}
      />
    </div>
  );
};

export default QuestionBankPickerModal;
