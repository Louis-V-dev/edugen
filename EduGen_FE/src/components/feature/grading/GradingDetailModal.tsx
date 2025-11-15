import { useCallback, useEffect, useState } from 'react';
import { X, Save, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { notify } from '../../common/Toast';
import { attemptsService } from '../../../services/attemptsService';
import { studentAnswerService } from '../../../services/studentAnswerService';
import { examService } from '../../../services/examService';
import { examQuestionService } from '../../../services/examQuestionService';
import { matrixService } from '../../../services/matrixService';
import { questionService } from '../../../services/questionService';
import type { AttemptsResponseDto } from '../../../services/attemptsService';
import type { StudentAnswerResponse } from '../../../services/studentAnswerService';
import type { ExamResponseDto, ExamQuestionResponseDto } from '../../../types';
import type { MatrixResponse, MatrixDetailResponse } from '../../../types/matrix';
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
  questionType?: string | null;
  studentAnswer?: StudentAnswerResponse;
  gradedPoints?: number;
  options?: Array<{
    optionId: number;
    optionText: string;
    isCorrect?: boolean;
  }>; // Options để hiển thị đáp án
}

export const GradingDetailModal: React.FC<GradingDetailModalProps> = ({
  attemptId,
  open,
  onClose,
  onUpdated,
}) => {
  const [attempt, setAttempt] = useState<AttemptsResponseDto | null>(null);
  const [exam, setExam] = useState<ExamResponseDto | null>(null);
  const [matrix, setMatrix] = useState<MatrixResponse | null>(null);
  const [matrixDetails, setMatrixDetails] = useState<MatrixDetailResponse[]>([]);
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

        // Load matrix and matrix details if available
        if (examData.matrix?.id) {
          try {
            const matrixData = await matrixService.getMatrix(examData.matrix.id);
            setMatrix(matrixData);
            if (matrixData.details && matrixData.details.length > 0) {
              setMatrixDetails(matrixData.details);
              console.log('📊 Matrix details loaded:', matrixData.details.length);
            }
          } catch (err) {
            console.warn('⚠️ Could not load matrix details:', err);
          }
        }

        // Load student answers
        const answers = await studentAnswerService.getAnswersByAttempt(attemptId);
        console.log('📝 Student answers loaded:', answers.length);
        answers.forEach((answer, idx) => {
          console.log(`Answer ${idx + 1}:`, {
            id: answer.id,
            examQuestionId: answer.examQuestionId,
            questionId: answer.questionId,
            selectedOptionIds: answer.selectedOptionIds,
            answerText: answer.answerText,
            isDraft: answer.isDraft,
            isCorrect: answer.isCorrect,
            pointsEarned: answer.pointsEarned
          });
        });

        // Load exam questions (fetch separately if not in examData)
        let examQuestions: ExamQuestionResponseDto[] = [];
        if (examData.examQuestions && examData.examQuestions.length > 0) {
          examQuestions = examData.examQuestions;
        } else {
          // Fetch exam questions separately - this should include options
          examQuestions = await examQuestionService.getQuestionsByExam(attemptData.examId);
        }
        
        // Debug: Log exam questions to check if options are included
        console.log('📋 Exam questions loaded:', examQuestions.length);
        examQuestions.forEach((eq, idx) => {
          if (eq.questionType === 'MULTIPLE_CHOICE' || eq.questionType === 'SINGLE_CHOICE') {
            console.log(`Question ${idx + 1} (ID: ${eq.id}):`, {
              hasOptions: !!eq.options,
              optionsCount: eq.options?.length || 0,
              options: eq.options
            });
          }
        });

        // Build grading items from exam questions
        if (examQuestions.length > 0) {
          // First, fetch options for questions that don't have them
          const questionsNeedingOptions = examQuestions.filter(
            eq => (!eq.options || eq.options.length === 0) && 
                  eq.questionId && 
                  (eq.questionType === 'MULTIPLE_CHOICE' || eq.questionType === 'SINGLE_CHOICE')
          );
          
          // Fetch options for questions that need them
          const optionsMap = new Map<number, any[]>();
          if (questionsNeedingOptions.length > 0) {
            console.log(`📥 Fetching options for ${questionsNeedingOptions.length} questions...`);
            const optionPromises = questionsNeedingOptions.map(async (eq) => {
              try {
                const questionResponse = await questionService.getQuestion(eq.questionId!);
                if (questionResponse.data?.data?.options) {
                  optionsMap.set(eq.questionId!, questionResponse.data.data.options);
                  console.log(`✅ Loaded ${questionResponse.data.data.options.length} options for question ${eq.questionId}`);
                }
              } catch (err) {
                console.warn(`⚠️ Could not load options for question ${eq.questionId}:`, err);
              }
            });
            await Promise.allSettled(optionPromises);
          }

          // Calculate points per question from matrix ONLY
          // MUST use matrix details, NOT actual exam questions count
          // If matrix details are not available, we cannot calculate points correctly
          if (matrixDetails.length === 0) {
            console.warn('⚠️ WARNING: No matrix details found! Cannot calculate points correctly without matrix.');
          }

          const items: GradingItem[] = examQuestions.map((eq: ExamQuestionResponseDto) => {
            // Try to find answer by examQuestionId first (more reliable)
            let answer = answers.find((a) => a.examQuestionId === eq.id);
            
            // If not found by examQuestionId, try by questionId
            if (!answer && eq.questionId) {
              answer = answers.find((a) => a.questionId === eq.questionId);
            }
            
            // Calculate points from matrix ONLY - MUST NOT use actual exam questions count
            let questionPoints = 0;
            
            // Priority 1: Calculate from matrix with percentage by level (if available)
            if (matrixDetails.length > 0 && matrix?.percentage) {
              // Get total score from matrix percentage (REQUIRED - not from exam)
              const totalScore = matrix.percentage.totalScore || 0;
              
              if (totalScore > 0 && eq.levelId) {
                // Get level percentage from matrix based on level name
                let levelPercentage = 0;
                const levelName = eq.levelName?.toLowerCase() || '';
                
                if (levelName.includes('nhận biết') || levelName.includes('nhan biet') || levelName.includes('recognition')) {
                  levelPercentage = matrix.percentage.percentageRecognition || 0;
                } else if (levelName.includes('thông hiểu') || levelName.includes('thong hieu') || levelName.includes('understanding')) {
                  levelPercentage = matrix.percentage.percentageUnderstanding || 0;
                } else if (levelName.includes('vận dụng cao') || levelName.includes('van dung cao') || levelName.includes('high application')) {
                  levelPercentage = matrix.percentage.percentageHighApplication || 0;
                } else if (levelName.includes('vận dụng') || levelName.includes('van dung') || levelName.includes('application')) {
                  levelPercentage = matrix.percentage.percentageApplication || 0;
                }
                
                if (levelPercentage > 0) {
                  // Count total questions for this level across ALL matrix details with same level (NOT actual questions count!)
                  const questionsInThisLevel = matrixDetails
                    .filter(d => d.levelId === eq.levelId)
                    .reduce((sum, d) => sum + (d.quantity || 0), 0);
                  
                  if (questionsInThisLevel > 0) {
                    // Calculate points for this level: (totalScore * levelPercentage%) / total questions in this level FROM MATRIX
                    const levelTotalPoints = (totalScore * levelPercentage) / 100;
                    questionPoints = levelTotalPoints / questionsInThisLevel;
                    
                    console.log(`📊 Question ${eq.id} points from matrix level percentage:`, {
                      levelName: eq.levelName,
                      levelPercentage: `${levelPercentage}%`,
                      levelTotalPoints: `${levelTotalPoints} điểm`,
                      questionsInThisLevel: `${questionsInThisLevel} câu (FROM MATRIX)`,
                      calculatedPoints: `${questionPoints.toFixed(2)} điểm/câu`,
                      totalScore: `${totalScore} điểm (FROM MATRIX)`,
                      formula: `(${totalScore} * ${levelPercentage}%) / ${questionsInThisLevel} = ${questionPoints.toFixed(2)}`
                    });
                  }
                }
              }
            }
            
            // Priority 2: Calculate from matrix (simple division if no percentage)
            // MUST use matrix total questions count, NOT actual exam questions count
            if (questionPoints === 0 && matrixDetails.length > 0) {
              // Calculate total questions from all matrix details (NOT from examQuestions.length!)
              const totalQuestionsFromMatrix = matrixDetails.reduce((sum, detail) => sum + (detail.quantity || 0), 0);
              
              if (totalQuestionsFromMatrix > 0) {
                // Use matrix.totalScore from percentage (REQUIRED - not from exam.totalPoints)
                const totalScore = matrix?.percentage?.totalScore || 0;
                
                if (totalScore > 0) {
                  // Points per question = totalScore FROM MATRIX / total questions FROM MATRIX
                  questionPoints = totalScore / totalQuestionsFromMatrix;
                  console.log(`📊 Question ${eq.id} points from matrix (${totalScore} điểm / ${totalQuestionsFromMatrix} câu FROM MATRIX):`, {
                    totalScore: `${totalScore} (FROM MATRIX)`,
                    totalQuestions: `${totalQuestionsFromMatrix} (FROM MATRIX, NOT ${examQuestions.length} actual questions)`,
                    calculatedPoints: questionPoints,
                    warning: 'Using matrix quantity, NOT actual exam questions count'
                  });
                } else {
                  console.warn(`⚠️ Question ${eq.id}: Cannot calculate points - matrix.percentage.totalScore is missing!`);
                }
              } else {
                console.warn(`⚠️ Question ${eq.id}: Cannot calculate points - totalQuestionsFromMatrix is 0!`);
              }
            } else if (matrixDetails.length === 0) {
              console.warn(`⚠️ Question ${eq.id}: Cannot calculate points - no matrix details available!`);
            }
            
            // NO FALLBACK to actual exam questions count - MUST use matrix only
            // If still 0, use eq.points as last resort (but warn)
            if (questionPoints === 0) {
              questionPoints = eq.points || 0;
              if (questionPoints === 0) {
                console.error(`❌ Question ${eq.id}: No points calculated! Matrix-based calculation failed.`);
              } else {
                console.warn(`⚠️ Question ${eq.id}: Using eq.points (${questionPoints}) as fallback - matrix calculation failed!`);
              }
            }
            
            // Debug: Log matching for all questions
            console.log(`🔍 Matching answer for question ${eq.id} (questionId: ${eq.questionId}):`, {
              examQuestionId: eq.id,
              questionId: eq.questionId,
              foundAnswer: !!answer,
              answerExamQuestionId: answer?.examQuestionId,
              answerQuestionId: answer?.questionId,
              selectedOptionIds: answer?.selectedOptionIds,
              answerText: answer?.answerText,
              hasSelectedOptionIds: answer?.selectedOptionIds && answer.selectedOptionIds.length > 0,
              hasAnswerText: !!answer?.answerText && answer.answerText.trim().length > 0,
              questionPoints,
              examRequirementId: eq.examRequirementId
            });

            // For multiple choice, auto-grade if answer exists
            let gradedPoints = 0;
            if (answer) {
              if (eq.questionType === 'MULTIPLE_CHOICE' || eq.questionType === 'SINGLE_CHOICE') {
                // Auto-grade: correct if isCorrect is true
                // Nếu đã có pointsEarned (đã chấm trước đó), dùng điểm đó, nếu không thì tự động chấm
                if (answer.pointsEarned !== null && answer.pointsEarned !== undefined) {
                  gradedPoints = answer.pointsEarned;
                } else {
                  // Tự động chấm dựa trên isCorrect
                  gradedPoints = answer.isCorrect ? questionPoints : 0;
                }
              } else if (eq.questionType === 'ESSAY') {
                // For essay, use pointsEarned if available, otherwise 0
                gradedPoints = answer.pointsEarned || 0;
              }
            }

            // Ensure options are properly mapped - use fetched options if available
            let options = eq.options || [];
            if ((!options || options.length === 0) && eq.questionId && optionsMap.has(eq.questionId)) {
              options = optionsMap.get(eq.questionId) || [];
            }
            
            // Debug: Log options để kiểm tra
            if (eq.questionType === 'MULTIPLE_CHOICE' || eq.questionType === 'SINGLE_CHOICE') {
              console.log(`Question ${eq.id} (questionId: ${eq.questionId}):`, {
                hasOptions: !!options && options.length > 0,
                optionsCount: options?.length || 0,
                options: options,
                answerSelectedOptionIds: answer?.selectedOptionIds,
                fetchedFromMap: optionsMap.has(eq.questionId || 0)
              });
            }

            return {
              examQuestionId: eq.id,
              questionText: eq.questionText,
              points: questionPoints, // Use calculated points from matrix
              questionType: eq.questionType,
              studentAnswer: answer,
              gradedPoints,
              options: options, // Lưu options để hiển thị đáp án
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
          // Validate: điểm phải từ 0 đến max points
          const validatedPoints = Math.max(0, Math.min(points, item.points));
          return { ...item, gradedPoints: validatedPoints };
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
      // Step 1: Update pointsEarned for each student answer
      const updatePromises = gradingItems
        .filter(item => item.studentAnswer && item.gradedPoints !== undefined)
        .map(async (item) => {
          if (!item.studentAnswer) return;
          
          try {
            // Try to update points using the new endpoint
            // If endpoint doesn't exist, we'll fall back to just updating attempt score
            await studentAnswerService.updateAnswerPoints(
              item.studentAnswer.id,
              item.gradedPoints || 0
            );
          } catch (err) {
            // If updateAnswerPoints fails (endpoint might not exist yet), log but continue
            console.warn(`Could not update points for answer ${item.studentAnswer.id}:`, err);
            // Continue with other answers
          }
        });

      await Promise.allSettled(updatePromises);

      // Step 2: Update attempt with total score
      await attemptsService.completeAttempt(attemptId, totalScore);

      notify.success('Lưu điểm thành công!');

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
                {exam.name} • Học sinh ID: {attempt.userId}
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
                  <div className="space-y-4">
                    {gradingItems.map((item, index) => {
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
                                  {isMultipleChoice ? (
                                    <div className="space-y-2">
                                      <div className="text-sm font-medium text-gray-700 mb-2">
                                        Câu trả lời của học sinh:
                                      </div>
                                      {/* Always show options if available, even if no answer selected */}
                                      {item.options && item.options.length > 0 ? (
                                        <div className="space-y-2">
                                          {item.options.map((option) => {
                                            // Ensure both are numbers for proper comparison
                                            const optionId = typeof option.optionId === 'number' ? option.optionId : Number(option.optionId);
                                            const selectedIds = item.studentAnswer?.selectedOptionIds?.map(id => 
                                              typeof id === 'number' ? id : Number(id)
                                            ) || [];
                                            const isSelected = selectedIds.includes(optionId);
                                            const isCorrect = option.isCorrect || false;
                                            
                                            // Debug log for matching
                                            if (import.meta.env.DEV) {
                                              console.log(`Option ${optionId}:`, {
                                                optionId,
                                                selectedIds,
                                                isSelected,
                                                isCorrect,
                                                optionText: option.optionText
                                              });
                                            }
                                            
                                            return (
                                              <div
                                                key={option.optionId}
                                                className={`flex items-start gap-2 p-2 rounded text-sm border ${
                                                  isSelected && isCorrect
                                                    ? 'bg-green-50 border-green-300'
                                                    : isSelected && !isCorrect
                                                    ? 'bg-red-50 border-red-300'
                                                    : isCorrect
                                                    ? 'bg-blue-50 border-blue-200'
                                                    : 'bg-white border-gray-200'
                                                }`}
                                              >
                                                {isSelected ? (
                                                  <CheckCircle2 className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                                                    isCorrect ? 'text-green-600' : 'text-red-600'
                                                  }`} />
                                                ) : (
                                                  <div className="h-4 w-4 mt-0.5 flex-shrink-0 rounded-full border-2 border-gray-300" />
                                                )}
                                                <div className="flex-1">
                                                  <span className={isSelected ? 'font-medium' : ''}>
                                                    {option.optionText}
                                                  </span>
                                                  {isCorrect && (
                                                    <span className="ml-2 text-xs text-blue-600">(Đáp án đúng)</span>
                                                  )}
                                                  {isSelected && !isCorrect && (
                                                    <span className="ml-2 text-xs text-red-600">(Sai)</span>
                                                  )}
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      ) : item.studentAnswer?.selectedOptionIds && item.studentAnswer.selectedOptionIds.length > 0 ? (
                                        <>
                                          {/* Fallback: Show option IDs if options not loaded */}
                                          <div className="space-y-2">
                                            <div className="text-sm text-orange-600 bg-orange-50 border border-orange-200 rounded p-2">
                                              ⚠️ Không thể tải danh sách phương án. Đã chọn các phương án ID: {item.studentAnswer.selectedOptionIds.join(', ')}
                                            </div>
                                            {item.studentAnswer.selectedOptionIds.map((optionId) => (
                                              <div key={optionId} className="text-sm text-gray-600 bg-white border border-gray-200 rounded p-2">
                                                Phương án ID: {optionId}
                                              </div>
                                            ))}
                                          </div>
                                        </>
                                      ) : (
                                        <div className="text-sm text-gray-400 bg-white border border-gray-200 rounded p-2">
                                          Học sinh chưa chọn phương án nào
                                        </div>
                                      )}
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
                            <div className="mt-4 flex items-start gap-4">
                              <div className="flex-1">
                                <div className="space-y-3">
                                  {/* Auto-grade status for multiple choice */}
                                  {isMultipleChoice && hasAnswer && (
                                    <div className="flex items-center gap-2">
                                      {item.studentAnswer?.isCorrect ? (
                                        <div className="flex items-center gap-2 text-emerald-600">
                                          <CheckCircle2 className="h-5 w-5" />
                                          <span className="text-sm font-medium">Đúng (tự động chấm)</span>
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-2 text-red-600">
                                          <XCircle className="h-5 w-5" />
                                          <span className="text-sm font-medium">Sai (tự động chấm)</span>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                  
                                  {/* Points input for ALL question types */}
                                  <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                      Điểm chấm <span className="text-gray-500 font-normal">(tối đa: {item.points} điểm)</span>
                                    </label>
                                    <div className="flex items-center gap-3">
                                    <Input
                                      type="number"
                                      min={0}
                                      max={item.points}
                                      step={0.1}
                                        value={item.gradedPoints ?? 0}
                                        onChange={(e) => {
                                          const value = parseFloat(e.target.value);
                                          if (!isNaN(value)) {
                                        handleUpdateGrading(
                                          item.examQuestionId,
                                              Math.max(0, Math.min(value, item.points))
                                            );
                                      }
                                        }}
                                      className="w-32"
                                        placeholder="0"
                                        disabled={isMultipleChoice} // Disable for multiple choice (auto-graded)
                                      />
                                      <span className="text-sm text-gray-500">
                                        / {item.points} điểm
                                        </span>
                                      {item.gradedPoints !== undefined && item.gradedPoints > item.points && (
                                        <span className="text-xs text-red-600">
                                          Vượt quá điểm tối đa!
                                        </span>
                                      )}
                                      </div>
                                    {item.gradedPoints !== undefined && item.gradedPoints < 0 && (
                                      <p className="mt-1 text-xs text-red-600">Điểm không thể âm</p>
                                    )}
                                    {item.gradedPoints !== undefined && item.gradedPoints > item.points && (
                                      <p className="mt-1 text-xs text-red-600">
                                        Điểm tối đa là {item.points} điểm
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                    })}
              </div>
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
          </>
          )}
        </div>
      </div>
    </div>
  );
};

