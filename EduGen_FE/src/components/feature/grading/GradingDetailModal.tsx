import { useCallback, useEffect, useState } from 'react';
import { X, Save, CheckCircle2, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import { attemptsService } from '../../../services/attemptsService';
import { studentAnswerService } from '../../../services/studentAnswerService';
import { examService } from '../../../services/examService';
import type { AttemptsResponse } from '../../../types';
import type { StudentAnswerResponse } from '../../../services/studentAnswerService';
import type { ExamResponseDto, ExamQuestionResponseDto } from '../../../types';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';

interface GradingDetailModalProps {
  attemptId: number | null;
  open: boolean;
  onClose: () => void;
  onUpdated?: () => void;
}

interface GradingItem {
  examQuestionId: number;
  questionText: string;
  points: number;
  questionType?: string;
  studentAnswer?: StudentAnswerResponse;
  gradedPoints?: number;
}

export const GradingDetailModal: React.FC<GradingDetailModalProps> = ({
  attemptId,
  open,
  onClose,
  onUpdated,
}) => {
  const [attempt, setAttempt] = useState<AttemptsResponse | null>(null);
  const [exam, setExam] = useState<ExamResponseDto | null>(null);
  const [studentAnswers, setStudentAnswers] = useState<StudentAnswerResponse[]>([]);
  const [gradingItems, setGradingItems] = useState<GradingItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalScore, setTotalScore] = useState<number>(0);

  const loadAttemptData = useCallback(async () => {
    if (!attemptId || !open) return;

    setIsLoading(true);
    setError(null);

    try {
      // Load attempt
      const attemptData = await attemptsService.getAttemptById(attemptId);
      setAttempt(attemptData);

      // Load exam
      if (attemptData.examId) {
        const examData = await examService.getExamById(attemptData.examId);
        setExam(examData);

        // Load student answers
        const answersResponse = await studentAnswerService.getAnswersByAttempt(attemptId);
        const answers = answersResponse.data || [];
        setStudentAnswers(answers);

        // Build grading items from exam questions
        if (examData.examQuestions) {
          const items: GradingItem[] = examData.examQuestions.map((eq: ExamQuestionResponseDto) => {
            const answer = answers.find(
              (a) => a.examQuestionId === eq.id || a.questionId === eq.questionId
            );

            // For multiple choice, auto-grade if answer exists
            let gradedPoints = 0;
            if (answer) {
              if (eq.questionType === 'MULTIPLE_CHOICE') {
                // Auto-grade: correct if isCorrect is true
                gradedPoints = answer.isCorrect ? (eq.points || 0) : 0;
              } else if (eq.questionType === 'ESSAY') {
                // For essay, use pointsEarned if available, otherwise 0
                gradedPoints = answer.pointsEarned || 0;
              }
            }

            return {
              examQuestionId: eq.id,
              questionText: eq.questionText,
              points: eq.points || 0,
              questionType: eq.questionType,
              studentAnswer: answer,
              gradedPoints,
            };
          });

          setGradingItems(items);
          const total = items.reduce((sum, item) => sum + (item.gradedPoints || 0), 0);
          setTotalScore(total);
        }
      }
    } catch (err) {
      console.error('Không thể tải dữ liệu bài làm:', err);
      setError(err instanceof Error ? err.message : 'Không thể tải dữ liệu bài làm');
    } finally {
      setIsLoading(false);
    }
  }, [attemptId, open]);

  useEffect(() => {
    loadAttemptData();
  }, [loadAttemptData]);

  const handleUpdateGrading = (examQuestionId: number, points: number) => {
    setGradingItems((prev) =>
      prev.map((item) => {
        if (item.examQuestionId === examQuestionId) {
          const newGradedPoints = Math.max(0, Math.min(points, item.points));
          return { ...item, gradedPoints: newGradedPoints };
        }
        return item;
      })
    );
  };

  useEffect(() => {
    const total = gradingItems.reduce((sum, item) => sum + (item.gradedPoints || 0), 0);
    setTotalScore(total);
  }, [gradingItems]);

  const handleSaveGrading = async () => {
    if (!attemptId) return;

    setIsSaving(true);
    setError(null);

    try {
      // Update student answers with points
      for (const item of gradingItems) {
        if (item.studentAnswer && item.gradedPoints !== undefined) {
          // For essay questions, we need to update the pointsEarned
          if (item.questionType === 'ESSAY') {
            // Note: This might require a backend API to update student answer points
            // For now, we'll just update the attempt score
          }
        }
      }

      // Update attempt with total score
      await attemptsService.completeAttempt(attemptId, totalScore);

      if (onUpdated) {
        onUpdated();
      }
      onClose();
    } catch (err) {
      console.error('Không thể lưu điểm:', err);
      setError(err instanceof Error ? err.message : 'Không thể lưu điểm');
    } finally {
      setIsSaving(false);
    }
  };

  const formatDateTime = (value?: string | null) => {
    if (!value) return '—';
    const dt = new Date(value);
    if (Number.isNaN(dt.getTime())) return '—';
    return dt.toLocaleString('vi-VN', { hour12: false });
  };

  if (!open) return null;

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
            <h2 className="text-2xl font-semibold text-gray-900">Chấm điểm bài làm</h2>
            {attempt && exam && (
              <p className="mt-1 text-sm text-gray-600">
                {exam.name} • Học sinh: {attempt.userName || `#${attempt.userId}`}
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
              Đang tải thông tin bài làm...
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          ) : !attempt || !exam ? (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-700">
              Không tìm thấy thông tin bài làm.
            </div>
          ) : (
            <>
              {/* Summary */}
              <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <p className="text-sm text-gray-500">Thời gian bắt đầu</p>
                  <p className="mt-1 text-base font-semibold text-gray-900">
                    {formatDateTime(attempt.startedAt)}
                  </p>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <p className="text-sm text-gray-500">Thời gian hoàn thành</p>
                  <p className="mt-1 text-base font-semibold text-gray-900">
                    {formatDateTime(attempt.completedAt)}
                  </p>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <p className="text-sm text-gray-500">Tổng điểm</p>
                  <p className="mt-1 text-2xl font-bold text-primary-600">
                    {totalScore.toFixed(1)} / {exam.totalPoints}
                  </p>
                </div>
              </div>

              {/* Grading Items */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Danh sách câu hỏi</h3>
                {gradingItems.length === 0 ? (
                  <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
                    Không có câu hỏi nào trong đề thi này.
                  </div>
                ) : (
                  gradingItems.map((item, index) => {
                    const isEssay = item.questionType === 'ESSAY';
                    const isMultipleChoice = item.questionType === 'MULTIPLE_CHOICE';
                    const hasAnswer = !!item.studentAnswer;

                    return (
                      <div
                        key={item.examQuestionId}
                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3">
                              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-600">
                                {index + 1}
                              </span>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-base font-medium text-gray-900">
                                    Câu {index + 1}
                                  </span>
                                  {isEssay && (
                                    <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
                                      Tự luận
                                    </span>
                                  )}
                                  {isMultipleChoice && (
                                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                                      Trắc nghiệm
                                    </span>
                                  )}
                                  <span className="text-sm text-gray-500">
                                    ({item.points} điểm)
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="mt-3 text-sm text-gray-700">{item.questionText}</div>

                            {/* Student Answer */}
                            <div className="mt-4">
                              <p className="mb-2 text-sm font-medium text-gray-700">
                                Câu trả lời của học sinh:
                              </p>
                              {hasAnswer ? (
                                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                                  {isMultipleChoice && item.studentAnswer?.selectedOptionIds ? (
                                    <div className="text-sm text-gray-700">
                                      Đã chọn các phương án: {item.studentAnswer.selectedOptionIds.join(', ')}
                                    </div>
                                  ) : item.studentAnswer?.answerText ? (
                                    <div className="whitespace-pre-wrap text-sm text-gray-700">
                                      {item.studentAnswer.answerText}
                                    </div>
                                  ) : (
                                    <div className="text-sm text-gray-400">Chưa trả lời</div>
                                  )}
                                </div>
                              ) : (
                                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-400">
                                  Học sinh chưa trả lời câu hỏi này
                                </div>
                              )}
                            </div>

                            {/* Grading Section */}
                            <div className="mt-4 flex items-center gap-4">
                              <div className="flex-1">
                                {isEssay ? (
                                  <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                      Điểm chấm (0 - {item.points})
                                    </label>
                                    <Input
                                      type="number"
                                      min={0}
                                      max={item.points}
                                      step={0.1}
                                      value={item.gradedPoints || 0}
                                      onChange={(e) =>
                                        handleUpdateGrading(
                                          item.examQuestionId,
                                          parseFloat(e.target.value) || 0
                                        )
                                      }
                                      className="w-32"
                                    />
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    {item.studentAnswer?.isCorrect ? (
                                      <div className="flex items-center gap-2 text-emerald-600">
                                        <CheckCircle2 className="h-5 w-5" />
                                        <span className="text-sm font-medium">Đúng</span>
                                        <span className="text-sm">
                                          ({item.gradedPoints} / {item.points} điểm)
                                        </span>
                                      </div>
                                    ) : (
                                      <div className="flex items-center gap-2 text-red-600">
                                        <XCircle className="h-5 w-5" />
                                        <span className="text-sm font-medium">Sai</span>
                                        <span className="text-sm">
                                          ({item.gradedPoints} / {item.points} điểm)
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Tổng điểm: <span className="font-semibold text-gray-900">{totalScore.toFixed(1)}</span> /{' '}
              {exam?.totalPoints || 0}
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose} disabled={isSaving}>
                Hủy
              </Button>
              <Button onClick={handleSaveGrading} loading={isSaving} disabled={isLoading}>
                <Save className="mr-2 h-4 w-4" />
                Lưu điểm
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

