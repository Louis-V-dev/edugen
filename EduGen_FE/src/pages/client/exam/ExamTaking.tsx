import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { Clock, Lock, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { examService } from '../../../services/examService';
import { examQuestionService } from '../../../services/examQuestionService';
import { attemptsService } from '../../../services/attemptsService';
import { studentAnswerService } from '../../../services/studentAnswerService';
import type { ExamResponseDto } from '../../../types/exam';
import type { AttemptsResponseDto } from '../../../services/attemptsService';

// Cấu trúc dữ liệu câu hỏi - dễ chuyển thành dynamic
interface QuestionOption {
  value: string; // A, B, C, D
  label: string;
  optionId?: number; // Actual optionId from database
}

interface QuestionData {
  id: number; // examQuestionId
  questionId: number | null; // actual questionId from database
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
  passageContent?: string; // Nội dung bài đọc nếu có
}

const QUESTIONS_PER_PAGE = 2; // Số câu hỏi mỗi trang

export const ExamTaking: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { examId } = useParams<{ examId: string }>();
  
  // State for exam data
  const [exam, setExam] = useState<ExamResponseDto | null>(null);
  const [questions, setQuestions] = useState<QuestionData[]>([]);
  const [readingPassage, setReadingPassage] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // State for exam taking
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [isPasswordVerified, setIsPasswordVerified] = useState(false);
  const [isExamStarted, setIsExamStarted] = useState(false);
  const [currentAttempt, setCurrentAttempt] = useState<AttemptsResponseDto | null>(null);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const questionRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const lastSaveTimeRef = useRef<number>(0); // Track last save time to avoid duplicate saves

  // Fetch exam and questions from API
  useEffect(() => {
    const fetchExamData = async () => {
      if (!examId) {
        setError('Không tìm thấy ID đề thi');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        // Fetch exam
        const examData = await examService.getExamById(Number(examId));
        setExam(examData);

        // Fetch exam questions (now includes options, skill, and passage)
        const examQuestions = await examQuestionService.getQuestionsByExam(Number(examId));
        
        // Map exam questions to QuestionData format (no need to fetch from question service)
        const questionDataList = examQuestions
          .map((eq) => {
            // Map to QuestionData format
            const questionData: QuestionData = {
              id: eq.id || 0, // examQuestionId
              questionId: eq.questionId || null, // actual questionId
              questionText: eq.questionText || '',
              points: eq.points || 0,
              questionType: eq.questionType === 'MULTIPLE_CHOICE' 
                ? 'MULTIPLE_CHOICE' 
                : eq.questionType === 'ESSAY' 
                ? 'ESSAY' 
                : 'SINGLE_CHOICE',
              displayOrder: eq.displayOrder || 0,
              skill: {
                id: eq.skillId || 0,
                name: eq.skillName || 'OTHER',
                displayName: eq.skillName ?? 'Khác',
              },
              options: eq.options?.map((opt, idx) => ({
                value: String.fromCharCode(65 + idx), // A, B, C, D...
                label: `${String.fromCharCode(65 + idx)}. ${opt.optionText}`,
                optionId: opt.optionId, // Store actual optionId
              })),
              passageContent: eq.passageContent ?? undefined,
            };

            // Set reading passage if available
            if (eq.passageContent) {
              setReadingPassage(eq.passageContent);
            }

            return questionData;
          })
          .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

        setQuestions(questionDataList);

        // Check for existing IN_PROGRESS attempt immediately after fetching exam
        // If found, skip password and start screen, and load saved answers
        try {
          const attempt = await attemptsService.getInProgressAttempt(Number(examId));
          if (attempt && attempt.startedAt) {
            setCurrentAttempt(attempt);
            setIsPasswordVerified(true); // Skip password verification
            setIsExamStarted(true); // Skip start screen
            
            // Calculate remaining time based on startedAt
            const startedAt = new Date(attempt.startedAt);
            const now = new Date();
            const elapsedSeconds = Math.floor((now.getTime() - startedAt.getTime()) / 1000);
            const totalSeconds = examData.durationMinutes * 60;
            const remaining = Math.max(0, totalSeconds - elapsedSeconds);
            
            setTimeRemaining(remaining);
            
            // If time is up, mark as completed
            if (remaining <= 0) {
              setTimeRemaining(0);
            }

            // Load saved answers from database
            try {
              const savedAnswers = await studentAnswerService.getAnswersByAttempt(attempt.id);
              console.log(`📥 Loaded ${savedAnswers.length} saved answers from database`);
              
              // Map saved answers to state
              const loadedAnswers: Record<number, string | string[]> = {};
              
              savedAnswers.forEach((savedAnswer) => {
                // Find the question by examQuestionId
                if (savedAnswer.examQuestionId) {
                  const question = questionDataList.find(q => q.id === savedAnswer.examQuestionId);
                  
                  if (question) {
                    if (question.questionType === 'ESSAY') {
                      // For essay, use answerText
                      if (savedAnswer.answerText) {
                        loadedAnswers[savedAnswer.examQuestionId] = savedAnswer.answerText;
                      }
                    } else {
                      // For multiple choice, map optionIds back to option values (A, B, C, D)
                      if (savedAnswer.selectedOptionIds && savedAnswer.selectedOptionIds.length > 0) {
                        const selectedValues = savedAnswer.selectedOptionIds
                          .map(optionId => {
                            // Find option by optionId
                            const option = question.options?.find(opt => opt.optionId === optionId);
                            return option?.value;
                          })
                          .filter((val): val is string => val !== undefined);
                        
                        if (selectedValues.length > 0) {
                          loadedAnswers[savedAnswer.examQuestionId] = 
                            question.questionType === 'MULTIPLE_CHOICE' ? selectedValues : selectedValues[0];
                        }
                      }
                    }
                  }
                }
              });
              
              if (Object.keys(loadedAnswers).length > 0) {
                setAnswers(loadedAnswers);
                console.log('✅ Restored answers from database:', Object.keys(loadedAnswers).length, 'answers');
              }
            } catch (loadErr) {
              console.error('Failed to load saved answers:', loadErr);
              // Continue without loading saved answers
            }
          }
        } catch (attemptErr) {
          console.error('Failed to check existing attempt:', attemptErr);
          // Continue without existing attempt - user will need to enter password and start
        }
      } catch (err: any) {
        console.error('Failed to fetch exam data:', err);
        
        // Handle 403 Forbidden - user may not be authenticated or doesn't have permission
        if (err?.response?.status === 403) {
          const errorMessage = err?.response?.data?.message || 'Bạn không có quyền truy cập đề thi này';
          setError(`Lỗi truy cập: ${errorMessage}. Vui lòng đăng nhập lại.`);
          
          // Redirect to login after 2 seconds
          setTimeout(() => {
            navigate('/client/login');
          }, 2000);
        } else if (err?.response?.status === 401) {
          setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
          setTimeout(() => {
            navigate('/client/login');
          }, 2000);
        } else {
          setError(err instanceof Error ? err.message : 'Không thể tải dữ liệu đề thi');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchExamData();
  }, [examId, navigate]);

  // Group questions by skill
  const questionsBySkill = useMemo(() => {
    const grouped: Record<string, QuestionData[]> = {};
    questions.forEach((question) => {
      const skillName = question.skill?.name || 'OTHER';
      if (!grouped[skillName]) {
        grouped[skillName] = [];
      }
      grouped[skillName].push(question);
    });
    return grouped;
  }, [questions]);

  // Get skill order (có thể sort theo displayOrder của skill)
  const skillOrder = ['READING', 'UNDERSTANDING', 'WRITING'];

  // Calculate pagination - get all questions in order
  const allQuestionsInOrder = useMemo(() => {
    const allQuestions: QuestionData[] = [];
    skillOrder.forEach((skillName) => {
      if (questionsBySkill[skillName]) {
        allQuestions.push(...questionsBySkill[skillName]);
      }
    });
    // Sort by displayOrder
    return allQuestions.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [questionsBySkill, skillOrder]);

  const totalQuestions = questions.length;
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


  // Đếm ngược thời gian - chỉ bắt đầu khi bấm "Bắt đầu"
  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0 || !isExamStarted) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev === null || prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, isExamStarted]);

  // Auto-save answers every 10 seconds (for testing - change back to 1 minute in production)
  useEffect(() => {
    if (!isExamStarted || !currentAttempt || !examId) {
      if (import.meta.env.DEV) {
        console.log('⏸️ Auto-save skipped:', {
          isExamStarted,
          hasAttempt: !!currentAttempt,
          examId,
        });
      }
      return;
    }

    const saveAllAnswers = async () => {
      try {
        const now = Date.now();
        // Only save if at least 10 seconds has passed since last save (for testing)
        if (now - lastSaveTimeRef.current < 10000) {
          return;
        }

        // Check if there are any answers to save
        const answerEntries = Object.entries(answers);
        if (answerEntries.length === 0) {
          console.log('ℹ️ No answers to save yet');
          return;
        }

        console.log(`💾 Starting auto-save for ${answerEntries.length} answers...`, {
          attemptId: currentAttempt.id,
          examId,
        });

        // Save all answers
        const savePromises = answerEntries.map(async ([examQuestionIdStr, answerValue]) => {
          const examQuestionId = Number(examQuestionIdStr);
          const question = questions.find(q => q.id === examQuestionId);
          
          if (!question) {
            console.warn(`Question not found for examQuestionId: ${examQuestionId}`);
            return; // Skip if question not found
          }

          // Prepare answer data
          let selectedOptionIds: number[] = [];
          let answerText: string | undefined = undefined;

          if (question.questionType === 'ESSAY') {
            // For essay questions, save as text
            answerText = typeof answerValue === 'string' ? answerValue : '';
          } else {
            // For multiple choice, map option values (A, B, C, D) to actual optionIds
            if (Array.isArray(answerValue)) {
              // Multiple choice - find optionIds from selected values
              selectedOptionIds = answerValue
                .map(val => {
                  // Find the option with matching value (A, B, C, D)
                  const option = question.options?.find(opt => opt.value === val);
                  return option?.optionId;
                })
                .filter((id): id is number => id !== undefined && id !== null);
            } else if (typeof answerValue === 'string') {
              // Single choice - find optionId from selected value
              const option = question.options?.find(opt => opt.value === answerValue);
              if (option?.optionId) {
                selectedOptionIds = [option.optionId];
              }
            }
          }

          // Save answer - use examQuestionId to map with exam_question table
          const saveData = {
            examQuestionId: examQuestionId, // ID của ExamQuestion (từ bảng exam_question)
            questionId: question.questionId || null, // ID của Question từ question bank (optional, for reference)
            examId: Number(examId),
            attemptId: currentAttempt.id,
            sessionId: `exam-${examId}-attempt-${currentAttempt.id}`, // Use attempt-based session
            selectedOptionIds: selectedOptionIds.length > 0 ? selectedOptionIds : undefined,
            answerText: answerText,
            isDraft: true, // Mark as draft until exam is submitted
          };

          console.log(`📤 Saving answer for examQuestionId ${examQuestionId}:`, {
            examQuestionId,
            questionId: question.questionId,
            attemptId: currentAttempt.id,
            hasOptions: selectedOptionIds.length > 0,
            hasText: !!answerText,
          });

          await studentAnswerService.saveAnswer(saveData);
        });

        const results = await Promise.allSettled(savePromises);
        const successCount = results.filter(r => r.status === 'fulfilled').length;
        const failCount = results.filter(r => r.status === 'rejected').length;
        
        lastSaveTimeRef.current = now;
        console.log(`✅ Auto-saved ${successCount} answers at ${new Date().toLocaleTimeString()}${failCount > 0 ? ` (${failCount} failed)` : ''}`);
        
        if (failCount > 0) {
          results.forEach((result, index) => {
            if (result.status === 'rejected') {
              console.error(`Failed to save answer ${index}:`, result.reason);
            }
          });
        }
      } catch (err) {
        console.error('❌ Failed to auto-save answers:', err);
        // Don't show error to user, just log it
      }
    };

    // Save immediately on mount/start, then every 10 seconds (for testing)
    saveAllAnswers();
    const interval = setInterval(saveAllAnswers, 10000); // 10000ms = 10 seconds

    return () => clearInterval(interval);
  }, [isExamStarted, currentAttempt, examId, answers, questions]);

  // Validate exam time before starting
  const validateExamTime = (): { isValid: boolean; message: string | null } => {
    if (!exam) {
      return { isValid: false, message: 'Không tìm thấy thông tin đề thi' };
    }

    // Nếu alwaysOpen = true, không cần kiểm tra thời gian
    if (exam.alwaysOpen) {
      return { isValid: true, message: null };
    }

    const now = new Date();
    
    // Kiểm tra thời gian bắt đầu
    if (exam.startTime) {
      const startTime = new Date(exam.startTime);
      if (now < startTime) {
        const formattedStart = startTime.toLocaleString('vi-VN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        return { 
          isValid: false, 
          message: `Đề thi chưa mở. Thời gian bắt đầu: ${formattedStart}` 
        };
      }
    }

    // Kiểm tra thời gian kết thúc
    if (exam.endTime) {
      const endTime = new Date(exam.endTime);
      if (now > endTime) {
        const formattedEnd = endTime.toLocaleString('vi-VN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        return { 
          isValid: false, 
          message: `Đề thi đã đóng. Thời gian kết thúc: ${formattedEnd}` 
        };
      }
    }

    return { isValid: true, message: null };
  };

  // Handle start exam - call API to save startTime to database
  const handleStartExam = async () => {
    if (!exam || !examId) return;

    // Validate exam time first
    const timeValidation = validateExamTime();
    if (!timeValidation.isValid) {
      setError(timeValidation.message || 'Không thể bắt đầu làm bài');
      return;
    }

    try {
      const attempt = await attemptsService.startAttempt(Number(examId));
      setCurrentAttempt(attempt);
      setIsExamStarted(true);
      
      // Set time remaining from exam duration
      setTimeRemaining(exam.durationMinutes * 60);

      // Load any existing saved answers for this attempt (in case user refreshed page)
      try {
        const savedAnswers = await studentAnswerService.getAnswersByAttempt(attempt.id);
        console.log(`📥 Loaded ${savedAnswers.length} saved answers for new attempt`);
        
        if (savedAnswers.length > 0) {
          // Map saved answers to state
          const loadedAnswers: Record<number, string | string[]> = {};
          
          savedAnswers.forEach((savedAnswer) => {
            if (savedAnswer.examQuestionId) {
              const question = questions.find(q => q.id === savedAnswer.examQuestionId);
              
              if (question) {
                if (question.questionType === 'ESSAY') {
                  if (savedAnswer.answerText) {
                    loadedAnswers[savedAnswer.examQuestionId] = savedAnswer.answerText;
                  }
                } else {
                  if (savedAnswer.selectedOptionIds && savedAnswer.selectedOptionIds.length > 0) {
                    const selectedValues = savedAnswer.selectedOptionIds
                      .map(optionId => {
                        const option = question.options?.find(opt => opt.optionId === optionId);
                        return option?.value;
                      })
                      .filter((val): val is string => val !== undefined);
                    
                    if (selectedValues.length > 0) {
                      loadedAnswers[savedAnswer.examQuestionId] = 
                        question.questionType === 'MULTIPLE_CHOICE' ? selectedValues : selectedValues[0];
                    }
                  }
                }
              }
            }
          });
          
          if (Object.keys(loadedAnswers).length > 0) {
            setAnswers(prev => ({ ...prev, ...loadedAnswers }));
            console.log('✅ Restored answers for new attempt:', Object.keys(loadedAnswers).length, 'answers');
          }
        }
      } catch (loadErr) {
        console.error('Failed to load saved answers for new attempt:', loadErr);
        // Continue without loading saved answers
      }
    } catch (err: any) {
      console.error('Failed to start exam:', err);
      setError(err instanceof Error ? err.message : 'Không thể bắt đầu làm bài. Vui lòng thử lại.');
    }
  };

  // Auto-verify ONLY if exam doesn't have password set (no password requirement)
  useEffect(() => {
    if (exam && (!exam.password || exam.password.trim() === '') && !isPasswordVerified) {
      setIsPasswordVerified(true);
    }
  }, [exam, isPasswordVerified]);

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


  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    
    if (!password.trim()) {
      setPasswordError('Vui lòng nhập mật khẩu');
      return;
    }

    // Check password from exam data
    if (!exam || !examId) {
      setPasswordError('Chưa tải được thông tin đề thi');
      return;
    }

    // Always verify password via backend API (even if exam.alwaysOpen, still verify if password is set)
    try {
      const isValid = await examService.verifyPassword(Number(examId), password);
      if (isValid) {
        setIsPasswordVerified(true);
      } else {
        setPasswordError('Mật khẩu không đúng. Vui lòng thử lại.');
      }
    } catch (err: any) {
      console.error('Failed to verify password:', err);
      setPasswordError(err instanceof Error ? err.message : 'Không thể xác thực mật khẩu. Vui lòng thử lại.');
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
    if (!examId) {
      console.error('No exam ID available');
      return;
    }
    // Navigate to review page with answers, questions, and attemptId
    navigate(`/exam/${examId}/review`, {
      state: {
        answers,
        questions: allQuestionsInOrder,
        attemptId: currentAttempt?.id, // Pass attemptId to review page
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

  const answeredCount = allQuestionsInOrder.filter((question) => {
    const answer = answers[question.id];
    
    if (question.questionType === 'MULTIPLE_CHOICE') {
      const selectedCount = Array.isArray(answer) ? answer.length : 0;
      const requiredCount = question.requiredAnswers || 1;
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

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải đề thi...</p>
        </Card>
      </div>
    );
  }

  // Error state
  if (error || !exam) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <div className="mb-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
              <Lock className="h-8 w-8 text-red-600" />
            </div>
            <p className="text-red-600 mb-2 font-semibold">Lỗi truy cập đề thi</p>
            <p className="text-gray-600 text-sm">{error || 'Không tìm thấy đề thi'}</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate(-1)}>Quay lại</Button>
            <Button onClick={() => navigate('/client/login')}>Đăng nhập</Button>
          </div>
        </Card>
      </div>
    );
  }

  // Password Modal (if exam has password set, MUST enter password before accessing)
  const requiresPassword = exam.password && exam.password.trim() !== '';
  if (!isPasswordVerified && requiresPassword) {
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
        </Card>
      </div>
    );
  }

  // Start screen - show after password verification, before exam starts
  if (isPasswordVerified && !isExamStarted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full text-center">
          <div className="mb-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary-100 mb-4">
              <Clock className="h-10 w-10 text-primary-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Sẵn sàng bắt đầu?</h2>
            <p className="text-gray-600 mb-2">
              <strong>{exam.name}</strong>
            </p>
            {exam.description && (
              <p className="text-gray-500 text-sm mb-4">{exam.description}</p>
            )}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <div className="space-y-2 text-left">
                <p className="text-gray-700">
                  <strong>Thời gian làm bài:</strong> {exam.durationMinutes} phút
                </p>
                <p className="text-gray-700">
                  <strong>Tổng số câu hỏi:</strong> {totalQuestions} câu
                </p>
                <p className="text-gray-700">
                  <strong>Tổng điểm:</strong> {exam.totalPoints || 0} điểm
                </p>
              </div>
            </div>
            <p className="text-gray-600 mb-6">
              Khi bạn bấm "Bắt đầu", thời gian làm bài sẽ bắt đầu đếm ngược. 
              Hãy đảm bảo bạn đã sẵn sàng trước khi bắt đầu.
            </p>
            {exam && !exam.alwaysOpen && (exam.startTime || exam.endTime) && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="text-sm text-blue-800">
                  <div className="font-medium mb-1">Thời gian làm bài:</div>
                  {exam.startTime && (
                    <div>Bắt đầu: {new Date(exam.startTime).toLocaleString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}</div>
                  )}
                  {exam.endTime && (
                    <div>Kết thúc: {new Date(exam.endTime).toLocaleString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}</div>
                  )}
                </div>
              </div>
            )}
            {(() => {
              const timeValidation = exam ? validateExamTime() : { isValid: false, message: null };
              const canStart = isPasswordVerified && timeValidation.isValid;
              
              return (
                <>
                  {!timeValidation.isValid && exam && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="text-sm text-red-800 font-medium">
                        {timeValidation.message}
                      </div>
                    </div>
                  )}
                  <div className="flex gap-3 justify-center">
                    <Button
                      variant="outline"
                      onClick={() => navigate(-1)}
                      className="px-6"
                    >
                      Quay lại
                    </Button>
                    <Button
                      onClick={handleStartExam}
                      className="px-8 py-3 text-lg"
                      disabled={!canStart}
                    >
                      Bắt đầu làm bài
                    </Button>
                  </div>
                </>
              );
            })()}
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
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">{exam.name}</h1>
                    {exam.description && (
                      <p className="text-gray-600 mb-2">{exam.description}</p>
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
              {currentQuestions.some(q => q.skill?.name === 'READING') && readingPassage && (
                <Card className="bg-blue-50 border-blue-200">
                  <div className="mb-3">
                    <h3 className="text-lg font-bold text-blue-900 mb-2">Bài đọc</h3>
                    <div className="text-gray-800 leading-relaxed whitespace-pre-line">
                      {readingPassage}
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
