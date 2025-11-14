import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { CheckCircle, XCircle, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';

// Interface cho câu hỏi (giống với ExamTaking)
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
  const [currentPage, setCurrentPage] = useState(1);
  const QUESTIONS_PER_PAGE = 2;

  // Lấy dữ liệu từ location state (được pass từ ExamTaking)
  const answers = (location.state?.answers as Record<number, string | string[]>) || {};
  const questions = (location.state?.questions as QuestionData[]) || [];

  // Group questions by skill
  const questionsBySkill = React.useMemo(() => {
    const grouped: Record<string, typeof questions> = {};
    questions.forEach((question) => {
      const skillName = question.skill?.name || 'OTHER';
      if (!grouped[skillName]) {
        grouped[skillName] = [];
      }
      grouped[skillName].push(question);
    });
    return grouped;
  }, [questions]);

  // Get skill order
  const skillOrder = ['READING', 'UNDERSTANDING', 'WRITING'];

  // Calculate pagination
  const getAllQuestionsInOrder = () => {
    const allQuestions: typeof questions = [];
    skillOrder.forEach((skillName) => {
      if (questionsBySkill[skillName]) {
        allQuestions.push(...questionsBySkill[skillName]);
      }
    });
    return allQuestions;
  };

  const allQuestionsInOrder = getAllQuestionsInOrder();
  const totalQuestions = questions.length;
  const totalPages = Math.ceil(totalQuestions / QUESTIONS_PER_PAGE);
  const startIndex = (currentPage - 1) * QUESTIONS_PER_PAGE;
  const endIndex = startIndex + QUESTIONS_PER_PAGE;
  const currentQuestions = allQuestionsInOrder.slice(startIndex, endIndex);

  // Kiểm tra xem câu hỏi đã được trả lời chưa
  const isQuestionAnswered = (questionId: number) => {
    const answer = answers[questionId];
    if (!answer) return false;
    
    if (Array.isArray(answer)) {
      return answer.length > 0;
    } else if (typeof answer === 'string') {
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = answer;
      const textContent = tempDiv.textContent || tempDiv.innerText || '';
      return textContent.trim().length > 0;
    }
    return false;
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToQuestion = (questionId: number) => {
    const questionElement = document.getElementById(`question-${questionId}`);
    if (questionElement) {
      questionElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Nếu không có dữ liệu, redirect về trang exam
  useEffect(() => {
    if (questions.length === 0) {
      navigate(`/exam/${examId}`);
    }
  }, [questions, examId, navigate]);

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full text-center">
          <p className="text-gray-600 mb-4">Không tìm thấy dữ liệu bài thi</p>
          <Button onClick={() => navigate(`/exam/${examId}`)}>
            Quay lại làm bài
          </Button>
        </Card>
      </div>
    );
  }

  const answeredCount = questions.filter(q => isQuestionAnswered(q.id)).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Main Content */}
          <div className="flex-1">
            {/* Header */}
            <div className="mb-6">
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">
                      Xem lại bài làm
                    </h1>
                    <p className="text-gray-600">
                      Đã trả lời: {answeredCount} / {totalQuestions} câu hỏi
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => navigate(`/exam/${examId}`)}
                    className="flex items-center gap-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Quay lại làm bài
                  </Button>
                </div>
              </Card>
            </div>

            {/* Questions Review */}
            <div className="space-y-6 mb-6">
              {currentQuestions.map((question, index) => {
                const globalIndex = startIndex + index;
                const answer = answers[question.id];
                const isAnswered = isQuestionAnswered(question.id);

                return (
                  <div
                    key={question.id}
                    id={`question-${question.id}`}
                  >
                    <Card>
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 text-primary-700 font-bold flex items-center justify-center">
                          {globalIndex + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700">
                              {question.skill?.displayName || 'Khác'}
                            </span>
                            <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700">
                              {question.points} điểm
                            </span>
                            {isAnswered ? (
                              <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-700 flex items-center gap-1">
                                <CheckCircle className="h-3 w-3" />
                                Đã trả lời
                              </span>
                            ) : (
                              <span className="text-xs px-2 py-1 rounded bg-red-100 text-red-700 flex items-center gap-1">
                                <XCircle className="h-3 w-3" />
                                Chưa trả lời
                              </span>
                            )}
                          </div>
                          <div className="text-gray-900 mb-4">
                            {question.questionText}
                          </div>
                          
                          {/* Answer Display */}
                          <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Câu trả lời của bạn:
                            </label>
                            {question.questionType === 'SINGLE_CHOICE' ? (
                              <div className="space-y-2">
                                {question.options?.map((option) => {
                                  const isSelected = answer === option.value;
                                  return (
                                    <div
                                      key={option.value}
                                      className={`p-3 border rounded-lg ${
                                        isSelected
                                          ? 'bg-blue-50 border-blue-500'
                                          : 'bg-gray-50 border-gray-300'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2">
                                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                                          isSelected ? 'border-blue-500 bg-blue-500' : 'border-gray-400'
                                        }`}>
                                          {isSelected && (
                                            <div className="w-2 h-2 rounded-full bg-white" />
                                          )}
                                        </div>
                                        <span className={isSelected ? 'font-medium text-blue-900' : 'text-gray-700'}>
                                          {option.label}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                                {!answer && (
                                  <p className="text-sm text-red-600 italic">Chưa chọn đáp án</p>
                                )}
                              </div>
                            ) : question.questionType === 'MULTIPLE_CHOICE' ? (
                              <div className="space-y-2">
                                {question.options?.map((option) => {
                                  const selectedAnswers = Array.isArray(answer) ? answer : [];
                                  const isSelected = selectedAnswers.includes(option.value);
                                  return (
                                    <div
                                      key={option.value}
                                      className={`p-3 border rounded-lg ${
                                        isSelected
                                          ? 'bg-blue-50 border-blue-500'
                                          : 'bg-gray-50 border-gray-300'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2">
                                        <div className={`w-4 h-4 border-2 rounded flex items-center justify-center ${
                                          isSelected ? 'border-blue-500 bg-blue-500' : 'border-gray-400'
                                        }`}>
                                          {isSelected && (
                                            <CheckCircle className="h-3 w-3 text-white" />
                                          )}
                                        </div>
                                        <span className={isSelected ? 'font-medium text-blue-900' : 'text-gray-700'}>
                                          {option.label}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                                {(!answer || (Array.isArray(answer) && answer.length === 0)) && (
                                  <p className="text-sm text-red-600 italic">Chưa chọn đáp án</p>
                                )}
                              </div>
                            ) : (
                              <div className="space-y-2">
                                {answer && typeof answer === 'string' ? (
                                  <div className="p-4 border border-gray-300 rounded-lg bg-gray-50">
                                    <div
                                      className="prose prose-sm max-w-none"
                                      dangerouslySetInnerHTML={{ __html: answer }}
                                    />
                                  </div>
                                ) : (
                                  <p className="text-sm text-red-600 italic">Chưa trả lời</p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            <Card className="mb-6">
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1}
                  className="flex items-center gap-2"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Trang trước
                </Button>
                
                <div className="text-sm text-gray-600">
                  Trang <span className="font-semibold">{currentPage}</span> / <span className="font-semibold">{totalPages}</span>
                </div>
                
                <Button
                  variant="outline"
                  onClick={handleNextPage}
                  disabled={currentPage >= totalPages}
                  className="flex items-center gap-2"
                >
                  Trang sau
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          </div>

          {/* Navigation Panel - Question Numbers */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <Card className="sticky top-6">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Danh sách câu hỏi</h3>
                <p className="text-xs text-gray-500">
                  Click vào số câu để chuyển đến
                </p>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {allQuestionsInOrder.map((question, index) => {
                  const isAnswered = isQuestionAnswered(question.id);
                  const isCurrentQuestion = currentQuestions.some(q => q.id === question.id);
                  const questionNumber = index + 1;
                  const questionPage = Math.ceil((index + 1) / QUESTIONS_PER_PAGE);
                  
                  return (
                    <button
                      key={question.id}
                      onClick={() => {
                        setCurrentPage(questionPage);
                        setTimeout(() => scrollToQuestion(question.id), 100);
                      }}
                      className={`
                        aspect-square rounded-lg border-2 transition-all duration-200
                        flex items-center justify-center font-semibold text-sm
                        active:scale-95
                        ${
                          isCurrentQuestion
                            ? 'bg-primary-100 border-primary-500 text-primary-700'
                            : isAnswered
                            ? 'bg-green-50 border-green-500 text-green-700'
                            : 'bg-gray-50 border-gray-300 text-gray-700'
                        }
                      `}
                      title={`Câu ${questionNumber}${isAnswered ? ' - Đã trả lời' : ' - Chưa trả lời'} (Trang ${questionPage})`}
                    >
                      {questionNumber}
                    </button>
                  );
                })}
              </div>
              
              {/* Summary */}
              <div className="mt-4 pt-4 border-t border-gray-200 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Đã trả lời:</span>
                  <span className="font-semibold text-green-600">{answeredCount}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Chưa trả lời:</span>
                  <span className="font-semibold text-red-600">{totalQuestions - answeredCount}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold">
                  <span className="text-gray-900">Tổng câu:</span>
                  <span className="text-gray-900">{totalQuestions}</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

