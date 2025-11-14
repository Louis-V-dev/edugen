import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Clock, Lock, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';

// Hardcoded data - không gọi API
const HARDCODED_EXAM = {
  id: 1,
  name: 'Kiểm tra 1 tiết: Văn học trung đại',
  description: 'Đề thi kiểm tra kiến thức về văn học trung đại Việt Nam',
  totalPoints: 100,
  durationMinutes: 45,
  password: '123456', // Password hardcode để test
  // Type hardcode từ exam.matrix.assessmentType
  assessmentType: 'PERIOD', // Có thể là: ORAL, FIFTEEN_MINUTE, PERIOD, MIDTERM, FINAL, FORMATIVE, SUMMATIVE
  assessmentTypeLabel: 'Kiểm tra 1 tiết',
};

// Bài đọc cho phần ĐỌC (READING)
const READING_PASSAGE = `Văn học trung đại Việt Nam là một giai đoạn văn học phát triển rực rỡ, kéo dài từ thế kỷ X đến thế kỷ XIX. Đây là thời kỳ văn học chịu ảnh hưởng sâu sắc của văn hóa Trung Hoa nhưng vẫn giữ được bản sắc dân tộc riêng biệt.

Một trong những tác phẩm tiêu biểu của giai đoạn này là "Truyện Kiều" của đại thi hào Nguyễn Du. Tác phẩm được sáng tác vào đầu thế kỷ XIX, dựa trên cốt truyện "Kim Vân Kiều truyện" của Thanh Tâm Tài Nhân (Trung Quốc). Tuy nhiên, Nguyễn Du đã Việt hóa hoàn toàn tác phẩm, biến nó thành một kiệt tác văn học Việt Nam với giá trị nhân đạo sâu sắc.

"Truyện Kiều" kể về cuộc đời đầy bi kịch của Thúy Kiều - một cô gái tài sắc vẹn toàn nhưng phải trải qua nhiều đau khổ. Tác phẩm không chỉ phản ánh số phận của người phụ nữ trong xã hội phong kiến mà còn thể hiện tư tưởng nhân đạo cao cả của tác giả.

Bên cạnh "Truyện Kiều", văn học trung đại Việt Nam còn có nhiều tác phẩm nổi tiếng khác như "Chinh phụ ngâm" của Đặng Trần Côn, "Cung oán ngâm khúc" của Nguyễn Gia Thiều, hay "Hoàng Lê nhất thống chí" của Ngô Gia Văn Phái. Mỗi tác phẩm đều mang những giá trị riêng, góp phần làm phong phú kho tàng văn học dân tộc.`;

// Cấu trúc dữ liệu câu hỏi - dễ chuyển thành dynamic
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
  requiredAnswers?: number; // Cho MULTIPLE_CHOICE
  options?: QuestionOption[]; // Cho SINGLE_CHOICE và MULTIPLE_CHOICE
}

const HARDCODED_QUESTIONS: QuestionData[] = [
  // Phần ĐỌC (READING) - Dựa trên bài đọc
  {
    id: 1,
    questionText: 'Theo bài đọc, "Truyện Kiều" của Nguyễn Du được sáng tác vào thời kỳ nào?',
    points: 10,
    questionType: 'SINGLE_CHOICE',
    displayOrder: 1,
    skill: {
      id: 1,
      name: 'READING',
      displayName: 'Đọc',
    },
    options: [
      { value: 'A', label: 'A. Thế kỷ XVIII' },
      { value: 'B', label: 'B. Đầu thế kỷ XIX' },
      { value: 'C', label: 'C. Cuối thế kỷ XIX' },
      { value: 'D', label: 'D. Thế kỷ XX' },
    ],
  },
  {
    id: 2,
    questionText: 'Theo bài đọc, chọn các tác phẩm được đề cập trong văn học trung đại Việt Nam:',
    points: 20,
    questionType: 'MULTIPLE_CHOICE',
    requiredAnswers: 3,
    displayOrder: 2,
    skill: {
      id: 1,
      name: 'READING',
      displayName: 'Đọc',
    },
    options: [
      { value: 'A', label: 'A. Truyện Kiều' },
      { value: 'B', label: 'B. Chinh phụ ngâm' },
      { value: 'C', label: 'C. Cung oán ngâm khúc' },
      { value: 'D', label: 'D. Hoàng Lê nhất thống chí' },
    ],
  },
  // Phần HIỂU (UNDERSTANDING) - Dựa trên bài đọc
  {
    id: 3,
    questionText: 'Dựa vào bài đọc, em hãy phân tích giá trị nhân đạo trong "Truyện Kiều" của Nguyễn Du.',
    points: 20,
    questionType: 'ESSAY',
    displayOrder: 3,
    skill: {
      id: 2,
      name: 'UNDERSTANDING',
      displayName: 'Hiểu',
    },
  },
  {
    id: 4,
    questionText: 'Theo bài đọc, Nguyễn Du đã "Việt hóa" tác phẩm như thế nào? Em hãy giải thích ý nghĩa của việc Việt hóa này.',
    points: 15,
    questionType: 'ESSAY',
    displayOrder: 4,
    skill: {
      id: 2,
      name: 'UNDERSTANDING',
      displayName: 'Hiểu',
    },
  },
  // Phần VIẾT (WRITING) - Dựa trên bài đọc
  {
    id: 5,
    questionText: 'Dựa vào bài đọc, em hãy viết một đoạn văn trình bày suy nghĩ về số phận người phụ nữ trong "Truyện Kiều" được phản ánh qua nhân vật Thúy Kiều.',
    points: 25,
    questionType: 'ESSAY',
    displayOrder: 5,
    skill: {
      id: 3,
      name: 'WRITING',
      displayName: 'Viết',
    },
  },
  {
    id: 6,
    questionText: 'Theo bài đọc, văn học trung đại Việt Nam "chịu ảnh hưởng sâu sắc của văn hóa Trung Hoa nhưng vẫn giữ được bản sắc dân tộc riêng biệt". Em hãy viết một bài văn nghị luận làm rõ nhận định này.',
    points: 30,
    questionType: 'ESSAY',
    displayOrder: 6,
    skill: {
      id: 3,
      name: 'WRITING',
      displayName: 'Viết',
    },
  },
];

const QUESTIONS_PER_PAGE = 2; // Số câu hỏi mỗi trang

export const ExamTaking: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [isPasswordVerified, setIsPasswordVerified] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const questionRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Group questions by skill
  const questionsBySkill = React.useMemo(() => {
    const grouped: Record<string, typeof HARDCODED_QUESTIONS> = {};
    HARDCODED_QUESTIONS.forEach((question) => {
      const skillName = (question as any).skill?.name || 'OTHER';
      if (!grouped[skillName]) {
        grouped[skillName] = [];
      }
      grouped[skillName].push(question);
    });
    return grouped;
  }, []);

  // Get skill order (có thể sort theo displayOrder của skill)
  const skillOrder = ['READING', 'UNDERSTANDING', 'WRITING'];

  // Calculate pagination - get all questions in order
  const getAllQuestionsInOrder = () => {
    const allQuestions: typeof HARDCODED_QUESTIONS = [];
    skillOrder.forEach((skillName) => {
      if (questionsBySkill[skillName]) {
        allQuestions.push(...questionsBySkill[skillName]);
      }
    });
    return allQuestions;
  };

  const allQuestionsInOrder = getAllQuestionsInOrder();
  const totalQuestions = HARDCODED_QUESTIONS.length;
  const totalPages = Math.ceil(totalQuestions / QUESTIONS_PER_PAGE);
  const startIndex = (currentPage - 1) * QUESTIONS_PER_PAGE;
  const endIndex = startIndex + QUESTIONS_PER_PAGE;
  const currentQuestions = allQuestionsInOrder.slice(startIndex, endIndex);

  // Handle scroll to question when coming from review page
  useEffect(() => {
    if (location.state?.scrollToQuestion && allQuestionsInOrder.length > 0) {
      const questionId = location.state.scrollToQuestion;
      const questionIndex = allQuestionsInOrder.findIndex(q => q.id === questionId);
      if (questionIndex >= 0) {
        const questionPage = Math.ceil((questionIndex + 1) / QUESTIONS_PER_PAGE);
        setCurrentPage(questionPage);
        setTimeout(() => {
          scrollToQuestion(questionId);
        }, 300);
      }
    }
  }, [location.state, allQuestionsInOrder]);

  // Khởi tạo dữ liệu hardcode
  useEffect(() => {
    // Set thời gian làm bài chỉ khi đã verify password
    if (isPasswordVerified) {
      setTimeRemaining(HARDCODED_EXAM.durationMinutes * 60);
    }
  }, [isPasswordVerified]);

  // Đếm ngược thời gian
  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0 || !isPasswordVerified) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev === null || prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, isPasswordVerified]);

  // Format thời gian
  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };


  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    
    if (!password.trim()) {
      setPasswordError('Vui lòng nhập mật khẩu');
      return;
    }

    // Hardcode password check
    if (password === HARDCODED_EXAM.password) {
      setIsPasswordVerified(true);
    } else {
      setPasswordError('Mật khẩu không đúng. Vui lòng thử lại.');
    }
  };

  const handleAnswerChange = (questionId: number, answer: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const handleMultipleChoiceChange = (questionId: number, optionValue: string, checked: boolean) => {
    setAnswers((prev) => {
      const currentAnswers = prev[questionId];
      const currentArray = Array.isArray(currentAnswers) ? currentAnswers : [];
      
      if (checked) {
        return {
          ...prev,
          [questionId]: [...currentArray, optionValue],
        };
      } else {
        return {
          ...prev,
          [questionId]: currentArray.filter((val) => val !== optionValue),
        };
      }
    });
  };


  // Kiểm tra trạng thái câu hỏi
  const checkQuestionStatus = (question: QuestionData) => {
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

  const handleReviewSubmit = () => {
    // Navigate to review page with answers and questions
    navigate(`/exam/${HARDCODED_EXAM.id}/review`, {
      state: {
        answers,
        questions: HARDCODED_QUESTIONS,
      }
    });
  };


  const scrollToQuestion = (questionId: number) => {
    const questionElement = questionRefs.current[questionId];
    if (questionElement) {
      questionElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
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

  const answeredCount = HARDCODED_QUESTIONS.filter((question) => {
    const answer = answers[question.id];
    
    if (question.questionType === 'MULTIPLE_CHOICE') {
      const selectedCount = Array.isArray(answer) ? answer.length : 0;
      const requiredCount = (question as any).requiredAnswers || 1;
      return selectedCount >= requiredCount;
    } else {
      if (Array.isArray(answer)) {
        return answer.length > 0;
      } else if (typeof answer === 'string') {
        return answer.trim().length > 0;
      }
      return false;
    }
  }).length;

  // Password Modal
  if (!isPasswordVerified) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 mb-4">
              <Lock className="h-8 w-8 text-primary-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Nhập mật khẩu</h2>
            <p className="text-gray-600">
              Vui lòng nhập mật khẩu để bắt đầu làm bài
            </p>
          </div>

          <form onSubmit={handlePasswordSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mật khẩu
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPasswordError('');
                }}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                  passwordError ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Nhập mật khẩu..."
                autoFocus
              />
              {passwordError && (
                <p className="mt-1 text-sm text-red-600">{passwordError}</p>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(-1)}
                className="flex-1"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                className="flex-1"
              >
                Xác nhận
              </Button>
            </div>
          </form>

          <div className="mt-4 text-xs text-center text-gray-500">
            <p>Mật khẩu test: <code className="bg-gray-100 px-1 rounded">123456</code></p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Main Content */}
          <div className="flex-1">
            {/* Header */}
            <div className="mb-6">
              <Card>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">{HARDCODED_EXAM.name}</h1>
                    {HARDCODED_EXAM.description && (
                      <p className="text-gray-600 mb-2">{HARDCODED_EXAM.description}</p>
                    )}
                  </div>
                  
                  {timeRemaining !== null && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 rounded-lg">
                      <Clock className="h-5 w-5 text-red-600" />
                      <span className={`font-bold text-lg ${
                        timeRemaining < 300 ? 'text-red-600' : 'text-gray-900'
                      }`}>
                        {formatTime(timeRemaining)}
                      </span>
                    </div>
                  )}
                </div>
              </Card>
            </div>

            {/* Questions - Chỉ hiển thị câu hỏi của trang hiện tại */}
            <div className="space-y-6 mb-6">
              {/* Hiển thị bài đọc nếu có câu hỏi READING trên trang hiện tại */}
              {currentQuestions.some(q => (q as any).skill?.name === 'READING') && (
                <Card className="bg-blue-50 border-blue-200">
                  <div className="mb-3">
                    <h3 className="text-lg font-bold text-blue-900 mb-2">Bài đọc</h3>
                    <div className="text-gray-800 leading-relaxed whitespace-pre-line">
                      {READING_PASSAGE}
                    </div>
                  </div>
                </Card>
              )}

              {currentQuestions.map((question, index) => {
                const globalIndex = startIndex + index;
                return (
                  <div
                    key={question.id}
                    ref={(el) => {
                      questionRefs.current[question.id] = el;
                    }}
                    id={`question-${question.id}`}
                  >
                    <Card>
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 text-primary-700 font-bold flex items-center justify-center">
                          {globalIndex + 1}
                        </div>
                        <div className="flex-1">
                          <div className="text-gray-900 mb-4">
                            {question.questionText}
                          </div>
                          
                          {/* Answer Input */}
                          <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Câu trả lời của bạn:
                              {question.questionType === 'MULTIPLE_CHOICE' && (question as any).requiredAnswers && (
                                <span className="text-gray-500 font-normal ml-1">
                                  (chọn {(question as any).requiredAnswers} đáp án)
                                </span>
                              )}
                            </label>
                            {question.questionType === 'SINGLE_CHOICE' ? (
                              <div className="space-y-2">
                                {question.options?.map((option) => (
                                  <label
                                    key={option.value}
                                    className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
                                  >
                                    <input
                                      type="radio"
                                      name={`question-${question.id}`}
                                      value={option.value}
                                      checked={answers[question.id] === option.value}
                                      onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                                      className="w-4 h-4 text-primary-600"
                                    />
                                    <span>{option.label}</span>
                                  </label>
                                ))}
                              </div>
                            ) : question.questionType === 'MULTIPLE_CHOICE' ? (
                              <div className="space-y-2">
                                {question.options?.map((option) => (
                                  <label
                                    key={option.value}
                                    className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
                                  >
                                    <input
                                      type="checkbox"
                                      value={option.value}
                                      checked={Array.isArray(answers[question.id]) && answers[question.id].includes(option.value)}
                                      onChange={(e) => handleMultipleChoiceChange(question.id, option.value, e.target.checked)}
                                      className="w-4 h-4 text-primary-600"
                                    />
                                    <span>{option.label}</span>
                                  </label>
                                ))}
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <textarea
                                  value={(() => {
                                    const answer = answers[question.id];
                                    return typeof answer === 'string' ? answer : '';
                                  })()}
                                  onChange={(e) => {
                                    handleAnswerChange(question.id, e.target.value);
                                  }}
                                  placeholder="Viết bài tại đây..."
                                  rows={12}
                                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-y min-h-[300px]"
                                />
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
                
                {currentPage === totalPages ? (
                  <Button
                    onClick={handleReviewSubmit}
                    className="flex items-center gap-2"
                  >
                    Nộp bài
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={handleNextPage}
                    className="flex items-center gap-2"
                  >
                    Trang sau
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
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
                  const isAnswered = checkQuestionStatus(question);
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
              
              {/* Linear Progress Indicator và Submit Button */}
              <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-primary-600 h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0}%` }}
                  />
                </div>
                <Button
                  onClick={handleReviewSubmit}
                  size="lg"
                  className="w-full"
                >
                  Nộp bài
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
