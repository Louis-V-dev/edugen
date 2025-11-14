import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Eye, RefreshCcw } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { QuestionCard } from '../../../components/feature/question/QuestionCard';
import { useQuestions } from '../../../hooks/useQuestions';
import { useQuestionMetadata } from '../../../hooks/useQuestionMetadata';
import { useGrades } from '../../../hooks/useGrades';
import { useLessons } from '../../../hooks/useLessons';
import type { Question } from '../../../types';
import { Snackbar, Alert, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';

export const PendingQuestionsPage = () => {
  const {
    questions,
    fetchQuestions,
    fetchQuestion,
    approveQuestion,
    rejectQuestion,
    isLoading,
    error,
    total,
    page,
    size,
    totalPages,
    changePage,
    changeSize,
    clearError,
  } = useQuestions();

  const { questionLevels, questionTypeDetails } = useQuestionMetadata();
  const { grades, fetchGrades, isLoading: isGradesLoading } = useGrades();
  const { lessons, fetchLessons, isLoading: isLessonsLoading } = useLessons();

  const [selectedGradeId, setSelectedGradeId] = useState<number | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);
  const [viewingQuestion, setViewingQuestion] = useState<Question | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Fetch grades on mount
  useEffect(() => {
    fetchGrades().catch((err) => console.error('Failed to load grades', err));
  }, [fetchGrades]);

  // Set default grade
  useEffect(() => {
    if (grades.length > 0 && selectedGradeId === null) {
      setSelectedGradeId(grades[0].gradeId);
    }
  }, [grades, selectedGradeId]);

  // Fetch lessons when grade changes
  useEffect(() => {
    if (selectedGradeId !== null) {
      fetchLessons(selectedGradeId).catch((err) => console.error('Failed to load lessons', err));
    }
  }, [selectedGradeId, fetchLessons]);

  // Fetch pending questions
  useEffect(() => {
    fetchQuestions({
      keyword: '',
      page: 0,
      size: 20,
      gradeId: selectedGradeId ?? undefined,
      lessonId: selectedLessonId ?? undefined,
      status: 'PENDING_APPROVAL', // Chỉ lấy câu hỏi chờ duyệt
    });
  }, [selectedGradeId, selectedLessonId, fetchQuestions]);

  const handleView = async (question: Question) => {
    try {
      const response = await fetchQuestion(question.questionId);
      if (response.success && response.data) {
        setViewingQuestion(response.data);
        setIsViewModalOpen(true);
      }
    } catch (err) {
      console.error('Error fetching question:', err);
      showFeedback('Không thể tải chi tiết câu hỏi', 'error');
    }
  };

  const handleApprove = async (questionId: number) => {
    setConfirmDialog({
      open: true,
      title: 'Xác nhận duyệt',
      message: 'Bạn có chắc chắn muốn duyệt câu hỏi này?',
      onConfirm: async () => {
        setConfirmDialog((prev) => ({ ...prev, open: false }));
        const response = await approveQuestion(questionId);
        if (response.success) {
          showFeedback('Đã duyệt câu hỏi thành công', 'success');
          setIsViewModalOpen(false);
          setViewingQuestion(null);
          // Refresh list
          setTimeout(() => {
            fetchQuestions({
              keyword: '',
              page: 0, // Reset về trang đầu
              size: 20,
              gradeId: selectedGradeId ?? undefined,
              lessonId: selectedLessonId ?? undefined,
              status: 'PENDING_APPROVAL',
            });
          }, 500);
        } else {
          showFeedback(response.message || 'Không thể duyệt câu hỏi', 'error');
        }
      },
    });
  };

  const handleReject = async (questionId: number) => {
    setConfirmDialog({
      open: true,
      title: 'Xác nhận từ chối',
      message: 'Bạn có chắc chắn muốn từ chối câu hỏi này?',
      onConfirm: async () => {
        setConfirmDialog((prev) => ({ ...prev, open: false }));
        const response = await rejectQuestion(questionId);
        if (response.success) {
          showFeedback('Đã từ chối câu hỏi thành công', 'success');
          setIsViewModalOpen(false);
          setViewingQuestion(null);
          // Refresh list
          setTimeout(() => {
            fetchQuestions({
              keyword: '',
              page: 0, // Reset về trang đầu
              size: 20,
              gradeId: selectedGradeId ?? undefined,
              lessonId: selectedLessonId ?? undefined,
              status: 'PENDING_APPROVAL',
            });
          }, 500);
        } else {
          showFeedback(response.message || 'Không thể từ chối câu hỏi', 'error');
        }
      },
    });
  };

  const showFeedback = (
    message: string,
    severity: 'success' | 'error' | 'info' | 'warning' = 'success',
  ) => {
    setFeedback({ open: true, message, severity });
  };

  const handleFeedbackClose = () => {
    setFeedback((prev) => ({ ...prev, open: false }));
  };

  const handleRefresh = () => {
    fetchQuestions({
      keyword: '',
      page,
      size,
      gradeId: selectedGradeId ?? undefined,
      lessonId: selectedLessonId ?? undefined,
      status: 'PENDING_APPROVAL',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Câu hỏi chờ duyệt</h1>
              <p className="text-sm text-gray-600 mt-1">
                Kiểm tra và duyệt các câu hỏi được tạo bởi AI trước khi đưa vào sử dụng
              </p>
            </div>
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <RefreshCcw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Làm mới
            </Button>
          </div>

          {/* Filters */}
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Khối lớp
              </label>
              <select
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={selectedGradeId ?? ''}
                onChange={(e) => {
                  const gradeId = e.target.value ? Number(e.target.value) : null;
                  setSelectedGradeId(gradeId);
                  setSelectedLessonId(null);
                }}
                disabled={isGradesLoading || grades.length === 0}
              >
                <option value="">Tất cả khối lớp</option>
                {grades.map((grade) => (
                  <option key={grade.gradeId} value={grade.gradeId}>
                    {grade.gradeName} (Khối {grade.gradeLevel})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bài học
              </label>
              <select
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={selectedLessonId ?? ''}
                onChange={(e) => {
                  const lessonId = e.target.value ? Number(e.target.value) : null;
                  setSelectedLessonId(lessonId);
                }}
                disabled={isLessonsLoading || !selectedGradeId || lessons.length === 0}
              >
                <option value="">Tất cả bài học</option>
                {lessons.map((lesson) => (
                  <option key={lesson.id} value={lesson.id}>
                    {lesson.lessonName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tổng số câu hỏi chờ duyệt</p>
                <p className="text-2xl font-bold text-amber-600 mt-1">{total}</p>
              </div>
              <div className="bg-amber-100 rounded-full p-3">
                <CheckCircle2 className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Questions List */}
        {isLoading && questions.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Đang tải câu hỏi...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-700">{error}</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              Thử lại
            </Button>
          </div>
        ) : questions.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <CheckCircle2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">Không có câu hỏi chờ duyệt</p>
            <p className="text-gray-600">Tất cả câu hỏi đã được duyệt hoặc chưa có câu hỏi nào được tạo từ AI</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 mb-6">
              {questions.map((question) => (
                <div key={question.questionId} className="bg-white rounded-lg shadow-sm p-6">
                  <QuestionCard
                    question={question}
                    onView={handleView}
                    onEdit={undefined} // Không cho phép edit câu hỏi chờ duyệt
                    onDelete={undefined} // Không cho phép delete câu hỏi chờ duyệt
                  />
                  <div className="mt-4 flex items-center justify-end gap-2 border-t pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleView(question)}
                      className="flex items-center gap-2"
                    >
                      <Eye className="h-4 w-4" />
                      Xem chi tiết
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleReject(question.questionId)}
                      className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                      disabled={isLoading}
                    >
                      <XCircle className="h-4 w-4" />
                      Từ chối
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleApprove(question.questionId)}
                      className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white"
                      disabled={isLoading}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Duyệt
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-white rounded-lg shadow-sm p-4 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Trang {page + 1} / {totalPages} ({total} câu hỏi)
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => changePage(page - 1)}
                    disabled={page === 0 || isLoading}
                  >
                    Trước
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => changePage(page + 1)}
                    disabled={page >= totalPages - 1 || isLoading}
                  >
                    Sau
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* View Modal */}
      {isViewModalOpen && viewingQuestion && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setIsViewModalOpen(false)} />
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
              <div className="bg-white px-6 py-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Chi tiết câu hỏi</h3>
                  <button
                    onClick={() => setIsViewModalOpen(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <XCircle className="h-6 w-6" />
                  </button>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Câu hỏi</label>
                    <div className="bg-gray-50 rounded-md p-3 text-sm" dangerouslySetInnerHTML={{ __html: viewingQuestion.questionText }} />
                  </div>
                  {viewingQuestion.explanationText && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Giải thích</label>
                      <div className="bg-gray-50 rounded-md p-3 text-sm" dangerouslySetInnerHTML={{ __html: viewingQuestion.explanationText }} />
                    </div>
                  )}
                  {viewingQuestion.options && viewingQuestion.options.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Các lựa chọn</label>
                      <div className="space-y-2">
                        {viewingQuestion.options.map((option, idx) => (
                          <div
                            key={idx}
                            className={`p-3 rounded-md border-2 ${
                              option.isCorrect
                                ? 'bg-green-50 border-green-200'
                                : 'bg-gray-50 border-gray-200'
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              {option.isCorrect ? (
                                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                              ) : (
                                <XCircle className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                              )}
                              <div className="flex-1">
                                <div className="text-sm font-medium text-gray-900">{option.optionText}</div>
                                {option.explanationOption && (
                                  <div className="text-xs text-gray-600 mt-1">{option.explanationOption}</div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="mt-6 flex items-center justify-end gap-2 border-t pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsViewModalOpen(false)}
                  >
                    Đóng
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleReject(viewingQuestion.questionId)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                    disabled={isLoading}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Từ chối
                  </Button>
                  <Button
                    onClick={() => handleApprove(viewingQuestion.questionId)}
                    className="bg-green-600 hover:bg-green-700 text-white"
                    disabled={isLoading}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Duyệt
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialog.open}
        onClose={() => setConfirmDialog((prev) => ({ ...prev, open: false }))}
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
      >
        <DialogTitle id="confirm-dialog-title">{confirmDialog.title}</DialogTitle>
        <DialogContent>
          <DialogContentText id="confirm-dialog-description">
            {confirmDialog.message}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setConfirmDialog((prev) => ({ ...prev, open: false }))}
            variant="outline"
          >
            Hủy
          </Button>
          <Button
            onClick={confirmDialog.onConfirm}
            className="bg-blue-600 hover:bg-blue-700 text-white"
            autoFocus
          >
            Xác nhận
          </Button>
        </DialogActions>
      </Dialog>

      {/* Feedback Snackbar */}
      <Snackbar
        open={feedback.open}
        autoHideDuration={4000}
        onClose={handleFeedbackClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={handleFeedbackClose}
          severity={feedback.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {feedback.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

