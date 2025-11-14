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
    
    // Xác nhận nộp bài (có cảnh báo nếu còn câu chưa trả lời)
    let confirmMessage = 'Bạn có chắc chắn muốn nộp bài? Sau khi nộp, bạn không thể chỉnh sửa.';
    
    if (unansweredQuestions.length > 0) {
      confirmMessage = `Bạn còn ${unansweredQuestions.length} câu hỏi chưa trả lời. Các câu này sẽ được tính 0 điểm. Bạn có chắc chắn muốn nộp bài? Sau khi nộp, bạn không thể chỉnh sửa.`;
    }
    
    const confirmed = await confirm(
      confirmMessage,
      {
        title: 'Xác nhận nộp bài',
        confirmText: 'Nộp bài',
        cancelText: 'Hủy',
        variant: unansweredQuestions.length > 0 ? 'warning' : 'default',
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

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Không có bài làm để xem lại</h2>
          <p className="text-gray-600 mb-4">Vui lòng quay lại trang làm bài để bắt đầu.</p>
          <Button onClick={() => navigate(`/exam/${examId}`)}>Quay lại làm bài</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">Kiểm tra lại bài làm</h1>
            <Button variant="outline" onClick={handleGoBack}>
              <ChevronLeft className="h-4 w-4 mr-2" /> Quay lại làm bài
            </Button>
          </div>
          <p className="text-gray-600 mb-6">Xem lại tất cả câu hỏi và câu trả lời của bạn trước khi nộp bài.</p>

          <div className="space-y-6">
            {questions.map((question, index) => {
              const isAnswered = checkQuestionStatus(question);
              const questionNumber = index + 1;
              const answer = answers[question.id];

              return (
                <Card key={question.id} className="p-4">
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                      ${isAnswered ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {questionNumber}
                    </div>
                    <div className="flex-1">
                      <div className="text-gray-900 font-semibold">{question.questionText}</div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <Button variant="outline" onClick={handleGoBack}>
              Quay lại làm bài
            </Button>
            <Button
              onClick={handleFinalSubmit}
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
