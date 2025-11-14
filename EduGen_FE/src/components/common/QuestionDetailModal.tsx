import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { questionService } from '../../services/questionService';
import type { Question, QuestionOption } from '../../types/question';
import { Button } from './Button';

interface QuestionDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  questionId: number | null;
}

export const QuestionDetailModal: React.FC<QuestionDetailModalProps> = ({
  isOpen,
  onClose,
  questionId,
}) => {
  const [question, setQuestion] = useState<Question | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !questionId) {
      setQuestion(null);
      setError(null);
      return;
    }

    const fetchQuestion = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await questionService.getQuestion(questionId);
        if (response.data?.success && response.data.data) {
          setQuestion(response.data.data);
        } else {
          setError(response.data?.message || 'Không thể tải chi tiết câu hỏi');
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Đã xảy ra lỗi khi tải chi tiết câu hỏi';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    void fetchQuestion();
  }, [isOpen, questionId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-xl font-semibold text-gray-900">Chi tiết câu hỏi</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
              <span className="ml-3 text-sm text-gray-600">Đang tải chi tiết câu hỏi...</span>
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-6 text-sm text-red-700">
              {error}
            </div>
          ) : question ? (
            <div className="space-y-6">
              {/* Question Text */}
              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-700">Nội dung câu hỏi</h3>
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                  <p className="whitespace-pre-wrap text-sm text-gray-900">{question.questionText}</p>
                </div>
              </div>

              {/* Question Metadata */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="mb-1 text-xs font-semibold text-gray-500">Loại câu hỏi</h4>
                  <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                    {question.questionType === 'MULTIPLE_CHOICE' ? 'Trắc nghiệm' : 'Tự luận'}
                  </span>
                </div>
                <div>
                  <h4 className="mb-1 text-xs font-semibold text-gray-500">Mức độ</h4>
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    {question.level?.name ?? 'Không rõ'}
                  </span>
                </div>
                {question.skillName && (
                  <div>
                    <h4 className="mb-1 text-xs font-semibold text-gray-500">Kỹ năng</h4>
                    <span className="inline-flex items-center rounded-full bg-purple-50 px-2.5 py-1 text-xs font-medium text-purple-700">
                      {question.skillName}
                    </span>
                  </div>
                )}
                {question.lessonName && (
                  <div>
                    <h4 className="mb-1 text-xs font-semibold text-gray-500">Bài học</h4>
                    <span className="text-xs text-gray-700">{question.lessonName}</span>
                  </div>
                )}
              </div>

              {/* Options (for multiple choice) */}
              {question.questionType === 'MULTIPLE_CHOICE' && question.options && question.options.length > 0 && (
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-gray-700">Các đáp án</h3>
                  <div className="space-y-2">
                    {question.options
                      .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
                      .map((option: QuestionOption, index: number) => (
                        <div
                          key={option.optionId}
                          className={`rounded-lg border p-3 ${
                            option.isCorrect
                              ? 'border-emerald-300 bg-emerald-50'
                              : 'border-gray-200 bg-white'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-0.5">
                              {option.isCorrect ? (
                                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                              ) : (
                                <XCircle className="h-5 w-5 text-gray-400" />
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-medium text-gray-500">Đáp án {index + 1}:</span>
                                {option.isCorrect && (
                                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                                    Đúng
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-sm text-gray-900">{option.optionText}</p>
                              {option.explanationOption && (
                                <p className="mt-2 text-xs text-gray-600 italic">
                                  Giải thích: {option.explanationOption}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Explanation */}
              {question.explanationText && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-gray-700">Giải thích</h3>
                  <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                    <p className="whitespace-pre-wrap text-sm text-gray-900">{question.explanationText}</p>
                  </div>
                </div>
              )}

              {/* Image */}
              {question.imgUrl && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-gray-700">Hình ảnh</h3>
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <img
                      src={question.imgUrl}
                      alt="Câu hỏi"
                      className="max-h-64 w-full rounded-lg object-contain"
                    />
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-4">
          <div className="flex justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              Đóng
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

