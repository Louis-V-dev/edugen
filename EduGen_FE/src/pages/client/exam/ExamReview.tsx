import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, XCircle, Clock, ArrowLeft } from 'lucide-react';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';

interface QuestionReview {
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
  options?: Array<{
    value: string;
    label: string;
    isCorrect?: boolean;
  }>;
  studentAnswer?: string | string[];
  correctAnswer?: string | string[];
  isCorrect?: boolean;
  score?: number;
}

export const ExamReview: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [exam, setExam] = useState<any>(null);
  const [questions, setQuestions] = useState<QuestionReview[]>([]);
  const [totalScore, setTotalScore] = useState<number>(0);
  const [maxScore, setMaxScore] = useState<number>(0);

  useEffect(() => {
    // TODO: Fetch exam review data from API
    // For now, using mock data
    const loadExamReview = async () => {
      setLoading(true);
      try {
        // Mock data - replace with actual API call
        const mockExam = {
          id: examId,
          name: 'Kiểm tra 1 tiết: Văn học trung đại',
          totalPoints: 100,
        };

        const mockQuestions: QuestionReview[] = [
          {
            id: 1,
            questionText: 'Tác giả của "Truyện Kiều" là ai?',
            points: 10,
            questionType: 'SINGLE_CHOICE',
            displayOrder: 1,
            skill: { id: 1, name: 'RECOGNITION', displayName: 'Nhận biết' },
            options: [
              { value: 'A', label: 'Nguyễn Du', isCorrect: true },
              { value: 'B', label: 'Nguyễn Trãi', isCorrect: false },
              { value: 'C', label: 'Hồ Xuân Hương', isCorrect: false },
              { value: 'D', label: 'Nguyễn Bỉnh Khiêm', isCorrect: false },
            ],
            studentAnswer: 'A',
            correctAnswer: 'A',
            isCorrect: true,
            score: 10,
          },
        ];

        setExam(mockExam);
        setQuestions(mockQuestions);
        setTotalScore(mockQuestions.reduce((sum, q) => sum + (q.score || 0), 0));
        setMaxScore(mockExam.totalPoints);
      } catch (error) {
        console.error('Error loading exam review:', error);
      } finally {
        setLoading(false);
      }
    };

    loadExamReview();
  }, [examId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <p className="mt-2 text-gray-600">Đang tải kết quả...</p>
        </div>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <div className="text-center">
            <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Không tìm thấy kết quả</h2>
            <p className="text-gray-600 mb-4">Không thể tải kết quả bài thi này.</p>
            <Button variant="outline" onClick={() => navigate(-1)}>
              Quay lại
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="mb-4 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </Button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{exam.name}</h1>
          <p className="text-gray-600">Kết quả bài thi</p>
        </div>

        {/* Score Summary */}
        <Card className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Tổng điểm</h2>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-primary-600">{totalScore}</span>
                <span className="text-xl text-gray-500">/ {maxScore}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600 mb-1">Tỷ lệ đạt</div>
              <div className="text-3xl font-bold text-gray-900">{percentage}%</div>
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className={`h-3 rounded-full ${
                  percentage >= 50 ? 'bg-green-500' : percentage >= 30 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
          </div>
        </Card>

        {/* Questions Review */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Chi tiết câu trả lời</h2>
          {questions.map((question, index) => (
            <Card key={question.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold text-gray-900">Câu {index + 1}</span>
                    <span className="text-sm text-gray-500">
                      ({question.points} điểm)
                    </span>
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                      {question.skill.displayName}
                    </span>
                  </div>
                  <p className="text-gray-900 mb-4">{question.questionText}</p>
                </div>
                {question.isCorrect !== undefined && (
                  <div className="ml-4">
                    {question.isCorrect ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-500" />
                    )}
                  </div>
                )}
              </div>

              {/* Options for multiple choice */}
              {question.questionType !== 'ESSAY' && question.options && (
                <div className="space-y-2 mb-4">
                  {question.options.map((option) => {
                    const isStudentAnswer = question.studentAnswer === option.value || 
                      (Array.isArray(question.studentAnswer) && question.studentAnswer.includes(option.value));
                    const isCorrectAnswer = option.isCorrect;
                    const isWrong = isStudentAnswer && !isCorrectAnswer;

                    return (
                      <div
                        key={option.value}
                        className={`p-3 rounded-lg border-2 ${
                          isCorrectAnswer
                            ? 'bg-green-50 border-green-500'
                            : isWrong
                            ? 'bg-red-50 border-red-500'
                            : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{option.value}.</span>
                          <span>{option.label}</span>
                          {isCorrectAnswer && (
                            <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
                          )}
                          {isWrong && (
                            <XCircle className="w-4 h-4 text-red-500 ml-auto" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Essay answer */}
              {question.questionType === 'ESSAY' && (
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Câu trả lời của bạn:</p>
                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-gray-900 whitespace-pre-wrap">
                        {question.studentAnswer || '(Chưa trả lời)'}
                      </p>
                    </div>
                  </div>
                  {question.correctAnswer && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Đáp án đúng:</p>
                      <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                        <p className="text-gray-900 whitespace-pre-wrap">{question.correctAnswer}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Score */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Điểm đạt được:</span>
                  <span className="font-semibold text-gray-900">
                    {question.score || 0} / {question.points}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => navigate('/dashboard')}>
            Về trang chủ
          </Button>
        </div>
      </div>
    </div>
  );
};


