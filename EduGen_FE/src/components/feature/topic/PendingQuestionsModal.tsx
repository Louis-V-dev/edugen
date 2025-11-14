import { useEffect, useState } from 'react';
import { X, CheckCircle2, XCircle, Eye, RefreshCcw } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { QuestionCard } from '../../../components/feature/question/QuestionCard';
import { useQuestions } from '../../../hooks/useQuestions';
import type { Question, TopicResponse } from '../../../types';
import { Snackbar, Alert, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';

interface PendingQuestionsModalProps {
  topic: TopicResponse;
  onClose: () => void;
}

export const PendingQuestionsModal: React.FC<PendingQuestionsModalProps> = ({
  topic,
  onClose,
}) => {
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
    totalPages,
    changePage,
  } = useQuestions();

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

  // Fetch pending questions for this topic
  useEffect(() => {
    fetchQuestions({
      keyword: '',
      page: 0,
      size: 20,
      topicId: topic.id, // Filter by topic
      status: 'PENDING_APPROVAL', // Only pending questions
    });
  }, [topic.id, fetchQuestions]);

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
              page: 0,
              size: 20,
              topicId: topic.id,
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
              page: 0,
              size: 20,
              topicId: topic.id,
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
      page: 0,
      size: 20,
      topicId: topic.id,
      status: 'PENDING_APPROVAL',
    });
  };

  return (
    <>
      {/* Main Modal */}
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
          <div
            className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
            onClick={onClose}
          />
          <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-6xl sm:w-full">
            {/* Header */}
            <div className="bg-white px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Câu hỏi chờ duyệt - {topic.topicName}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Tổng số: {total} câu hỏi chờ duyệt
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRefresh}
                    disabled={isLoading}
                    className="flex items-center gap-2"
                  >
                    <RefreshCcw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                    Làm mới
                  </Button>
                  <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="bg-white px-6 py-4 max-h-[70vh] overflow-y-auto">
              {isLoading && questions.length === 0 ? (
                <div className="text-center py-12">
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
                <div className="text-center py-12">
                  <CheckCircle2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-900 mb-2">
                    Không có câu hỏi chờ duyệt
                  </p>
                  <p className="text-gray-600">
                    Tất cả câu hỏi của chủ đề này đã được duyệt
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {questions.map((question) => (
                      <div key={question.questionId} className="bg-white rounded-lg border border-gray-200 p-4">
                        <QuestionCard
                          question={question}
                          onView={handleView}
                          onEdit={undefined}
                          onDelete={undefined}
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
                    <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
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
          </div>
        </div>
      </div>

      {/* View Question Detail Modal */}
      {isViewModalOpen && viewingQuestion && (
        <div className="fixed inset-0 z-[60] overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
              onClick={() => setIsViewModalOpen(false)}
            />
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
              <div className="bg-white px-6 py-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Chi tiết câu hỏi</h3>
                  <button
                    onClick={() => setIsViewModalOpen(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Câu hỏi</label>
                    <div
                      className="bg-gray-50 rounded-md p-3 text-sm"
                      dangerouslySetInnerHTML={{ __html: viewingQuestion.questionText }}
                    />
                  </div>
                  {viewingQuestion.explanationText && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Giải thích</label>
                      <div
                        className="bg-gray-50 rounded-md p-3 text-sm"
                        dangerouslySetInnerHTML={{ __html: viewingQuestion.explanationText }}
                      />
                    </div>
                  )}
                  {viewingQuestion.options && viewingQuestion.options.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Các lựa chọn</label>
                      <div className="space-y-2">
                        {viewingQuestion.options.map((option, index) => (
                          <div
                            key={index}
                            className={`flex items-start gap-2 p-2 rounded text-sm ${
                              option.isCorrect
                                ? 'bg-green-50 border border-green-200'
                                : 'bg-gray-50 border border-gray-200'
                            }`}
                          >
                            {option.isCorrect ? (
                              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                            ) : (
                              <XCircle className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                            )}
                            <span
                              className={
                                option.isCorrect ? 'text-green-900 font-medium' : 'text-gray-700'
                              }
                            >
                              {option.optionText}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Mức độ</label>
                      <p className="bg-gray-50 rounded-md p-3 text-sm">
                        {viewingQuestion.level?.name}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Loại câu hỏi</label>
                      <p className="bg-gray-50 rounded-md p-3 text-sm">{viewingQuestion.questionType}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Khối lớp</label>
                      <p className="bg-gray-50 rounded-md p-3 text-sm">{viewingQuestion.gradeName}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Bài học</label>
                      <p className="bg-gray-50 rounded-md p-3 text-sm">{viewingQuestion.lessonName}</p>
                    </div>
                    {viewingQuestion.passageTitle && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Bài đọc</label>
                        <p className="bg-gray-50 rounded-md p-3 text-sm">{viewingQuestion.passageTitle}</p>
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                      <p
                        className={`rounded-md p-3 text-sm font-medium ${
                          viewingQuestion.status === 'PENDING_APPROVAL'
                            ? 'bg-amber-50 text-amber-700'
                            : viewingQuestion.status === 'APPROVED'
                            ? 'bg-green-50 text-green-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {viewingQuestion.status === 'PENDING_APPROVAL'
                          ? 'Chờ duyệt'
                          : viewingQuestion.status === 'APPROVED'
                          ? 'Đã duyệt'
                          : 'Đã từ chối'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setIsViewModalOpen(false)}>
                  Đóng
                </Button>
                {viewingQuestion.status === 'PENDING_APPROVAL' && (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => handleReject(viewingQuestion.questionId)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                      disabled={isLoading}
                    >
                      <XCircle className="h-4 w-4 mr-1" />
                      Từ chối
                    </Button>
                    <Button
                      onClick={() => handleApprove(viewingQuestion.questionId)}
                      className="bg-green-600 hover:bg-green-700 text-white"
                      disabled={isLoading}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1" />
                      Duyệt
                    </Button>
                  </>
                )}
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

      {/* Snackbar for feedback */}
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
    </>
  );
};

