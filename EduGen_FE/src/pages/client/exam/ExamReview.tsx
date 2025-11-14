import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ChevronLeft, CheckCircle2, XCircle } from 'lucide-react';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { notify } from '../../../components/common/Toast';
import { useConfirmDialog } from '../../../components/common/ConfirmDialog';

// Import shared data structure
interface QuestionOption {
  value: string;
  label: string;
}

interface QuestionData {
  id: number;
  questionText: string;
  points: number;
  questionType: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'ESSAY';
  displayOrder: number;
  skill: {
    id: number;
    name: string;
    displayName: string;
  };
  requiredAnswers?: number;
  options?: QuestionOption[];
}

// Import from ExamTaking - temporary until API integration
// In production, this should come from API or shared state management

export const ExamReview: React.FC = () => {
  const navigate = useNavigate();
  const { examId } = useParams<{ examId: string }>();
  const location = useLocation();
  const { confirm, Dialog } = useConfirmDialog();

  // Get answers from location state or localStorage
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});
  const [questions, setQuestions] = useState<QuestionData[]>([]);

  useEffect(() => {
    // Get answers from location state
    if (location.state?.answers) {
      setAnswers(location.state.answers);
    } else {
      // Fallback to localStorage
      const savedAnswers = localStorage.getItem(`exam_${examId}_answers`);
      if (savedAnswers) {
        setAnswers(JSON.parse(savedAnswers));
      }
    }

    // Get questions from location state
    if (location.state?.questions) {
      setQuestions(location.state.questions);
    } else {
      // Fallback - should not happen in production
      notify.error('Không tìm thấy dữ liệu câu hỏi. Vui lòng quay lại trang làm bài.');
    }
  }, [location.state, examId]);

  // Kiểm tra trạng thái câu hỏi
  const checkQuestionStatus = (question: QuestionData): boolean => {
    const answer = answers[question.id];
    
    if (question.questionType === 'MULTIPLE_CHOICE') {
      const selectedCount = Array.isArray(answer) ? answer.length : 0;
      const requiredCount = question.requiredAnswers || 1;
      return selectedCount >= requiredCount;
    } else {
      if (Array.isArray(answer)) {
        return answer.length > 0;
      } else if (typeof answer === 'string') {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = answer;
        const textContent = tempDiv.textContent || tempDiv.innerText || '';
        return textContent.trim().length > 0;
      }
      return false;
    }
  };

  const handleGoBack = () => {
    navigate(`/exam/${examId}`);
  };

  const handleFinalSubmit = async () => {
    // Kiểm tra xem đã trả lời đủ câu hỏi chưa
    const unansweredQuestions = questions.filter(q => !checkQuestionStatus(q));
    
    if (unansweredQuestions.length > 0) {
      notify.error(`Bạn còn ${unansweredQuestions.length} câu hỏi chưa trả lời. Vui lòng hoàn thành tất cả câu hỏi trước khi nộp bài.`, {
        autoClose: 5000,
      });
      return;
    }
    
    // Xác nhận nộp bài
    const confirmed = await confirm(
      'Bạn có chắc chắn muốn nộp bài? Sau khi nộp, bạn không thể chỉnh sửa.',
      {
        title: 'Xác nhận nộp bài',
        confirmText: 'Nộp bài',
        cancelText: 'Hủy',
        variant: 'warning',
      }
    );

    if (confirmed) {
      console.log('Submitting answers:', answers);
      notify.success('Tính năng nộp bài đang được phát triển. Đáp án của bạn đã được lưu tạm thời.');
      // Navigate back to dashboard or exam result page
      navigate('/dashboard');
    }
  };

  const handleQuestionClick = (questionId: number) => {
    navigate(`/exam/${examId}`, {
      state: { scrollToQuestion: questionId, answers }
    });
  };

  const answeredCount = questions.filter(q => checkQuestionStatus(q)).length;
  const unansweredCount = questions.length - answeredCount;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Kiểm tra lại bài làm</h1>
                <p className="text-gray-600">Xem lại tất cả câu hỏi trước khi nộp bài</p>
              </div>
              <Button
                variant="outline"
                onClick={handleGoBack}
                className="flex items-center gap-2"
              >
                <ChevronLeft className="h-4 w-4" />
                Quay lại
              </Button>
            </div>
          </Card>
        </div>

        {/* Summary */}
        <Card className="mb-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{questions.length}</div>
              <div className="text-sm text-gray-600">Tổng số câu</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{answeredCount}</div>
              <div className="text-sm text-gray-600">Đã trả lời</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{unansweredCount}</div>
              <div className="text-sm text-gray-600">Chưa trả lời</div>
            </div>
          </div>
        </Card>

        {/* Warning if unanswered */}
        {unansweredCount > 0 && (
          <Card className="mb-6 bg-red-50 border-red-200">
            <div className="flex items-start gap-3">
              <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-800 font-semibold mb-1">⚠️ Cảnh báo</p>
                <p className="text-red-700 text-sm">
                  Bạn còn {unansweredCount} câu hỏi chưa trả lời. 
                  Vui lòng hoàn thành tất cả câu hỏi trước khi nộp bài.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Questions List - Vertical Layout */}
        <Card>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Danh sách câu hỏi</h2>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>Đã trả lời</span>
              </div>
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-600" />
                <span>Chưa trả lời</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {questions.map((question, index) => {
              const isAnswered = checkQuestionStatus(question);
              const questionNumber = index + 1;
              
              return (
                <button
                  key={question.id}
                  onClick={() => handleQuestionClick(question.id)}
                  className={`
                    w-full p-4 rounded-lg border-2 transition-all duration-200
                    flex items-center justify-between
                    text-left
                    ${isAnswered 
                      ? 'bg-green-50 border-green-500 hover:bg-green-100' 
                      : 'bg-red-50 border-red-500 hover:bg-red-100'
                    }
                  `}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className={`
                      flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold
                      ${isAnswered 
                        ? 'bg-green-500 text-white' 
                        : 'bg-red-500 text-white'
                      }
                    `}>
                      {questionNumber}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-gray-900 font-medium mb-1">
                        Câu {questionNumber}
                      </div>
                      <div className="text-sm text-gray-600 line-clamp-2">
                        {question.questionText}
                      </div>
                    </div>
                  </div>
                  <div className="flex-shrink-0 ml-4">
                    {isAnswered ? (
                      <CheckCircle2 className="h-6 w-6 text-green-600" />
                    ) : (
                      <XCircle className="h-6 w-6 text-red-600" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Actions */}
        <Card className="mt-6">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handleGoBack}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Quay lại làm bài
            </Button>
            <Button
              onClick={handleFinalSubmit}
              disabled={unansweredCount > 0}
              size="lg"
            >
              Xác nhận nộp bài
            </Button>
          </div>
        </Card>
      </div>
      {Dialog}
    </div>
  );
};

