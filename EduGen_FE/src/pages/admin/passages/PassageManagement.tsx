import { useEffect, useState, useMemo } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, RotateCcw, Eye, Search, BookOpen, X, FileText, GraduationCap } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { PassageFormModal } from '../../../components/feature/passage/PassageFormModal';
import { usePassages } from '../../../hooks/usePassages';
import type { Passage } from '../../../types';
import { Snackbar, Alert, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';

export const PassageManagement = () => {
  const {
    passages,
    fetchPassages,
    fetchPassage,
    createPassage,
    updatePassage,
    deletePassage,
    restorePassage,
    isLoading,
    error,
    clearError,
  } = usePassages();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingPassage, setEditingPassage] = useState<Passage | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [viewingPassage, setViewingPassage] = useState<Passage | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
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
  const [feedback, setFeedback] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    fetchPassages();
  }, [fetchPassages]);

  // Filter passages by search keyword
  const filteredPassages = useMemo(() => {
    if (!searchKeyword.trim()) {
      return passages;
    }
    const keyword = searchKeyword.toLowerCase().trim();
    return passages.filter(
      (passage) =>
        passage.title.toLowerCase().includes(keyword) ||
        passage.content.toLowerCase().includes(keyword) ||
        (passage.gradeName && passage.gradeName.toLowerCase().includes(keyword)) ||
        (passage.lessonName && passage.lessonName.toLowerCase().includes(keyword))
    );
  }, [passages, searchKeyword]);

  const handleCreate = () => {
    setFormMode('create');
    setEditingPassage(null);
    setIsFormOpen(true);
  };

  const handleEdit = async (passage: Passage) => {
    try {
      const response = await fetchPassage(passage.id);
      if (response.success && response.data) {
        setEditingPassage(response.data);
        setFormMode('edit');
        setIsFormOpen(true);
      }
    } catch (err) {
      console.error('Error fetching passage:', err);
      showFeedback('Không thể tải thông tin bài đọc', 'error');
    }
  };

  const handleView = async (passage: Passage) => {
    try {
      const response = await fetchPassage(passage.id);
      if (response.success && response.data) {
        setViewingPassage(response.data);
        setIsViewModalOpen(true);
      }
    } catch (err) {
      console.error('Error fetching passage:', err);
      showFeedback('Không thể tải thông tin bài đọc', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    setConfirmDialog({
      open: true,
      title: 'Xác nhận xóa',
      message: 'Bạn có chắc chắn muốn xóa bài đọc này? Hành động này không thể hoàn tác.',
      onConfirm: async () => {
        setConfirmDialog((prev) => ({ ...prev, open: false }));
        try {
          const response = await deletePassage(id);
          if (response.success) {
            fetchPassages();
            showFeedback('Xóa bài đọc thành công', 'success');
          } else {
            showFeedback(response.message || 'Xóa bài đọc thất bại', 'error');
          }
        } catch (err) {
          console.error('Error deleting passage:', err);
          showFeedback('Có lỗi xảy ra khi xóa bài đọc', 'error');
        }
      },
    });
  };

  const handleRestore = async (id: number) => {
    setConfirmDialog({
      open: true,
      title: 'Xác nhận khôi phục',
      message: 'Bạn có chắc chắn muốn khôi phục bài đọc này?',
      onConfirm: async () => {
        setConfirmDialog((prev) => ({ ...prev, open: false }));
        try {
          const response = await restorePassage(id);
          if (response.success) {
            fetchPassages();
            showFeedback('Khôi phục bài đọc thành công', 'success');
          } else {
            showFeedback(response.message || 'Khôi phục bài đọc thất bại', 'error');
          }
        } catch (err) {
          console.error('Error restoring passage:', err);
          showFeedback('Có lỗi xảy ra khi khôi phục bài đọc', 'error');
        }
      },
    });
  };

  const handleSubmit = async (data: { title: string; content: string; gradeId: number; lessonId: number }) => {
    setSubmitting(true);
    try {
      let response;
      if (formMode === 'create') {
        response = await createPassage(data);
      } else if (editingPassage) {
        response = await updatePassage(editingPassage.id, data);
      }

      if (response?.success) {
        setIsFormOpen(false);
        setEditingPassage(null);
        fetchPassages();
        showFeedback(
          formMode === 'create' ? 'Tạo bài đọc thành công' : 'Cập nhật bài đọc thành công',
          'success'
        );
      } else {
        showFeedback(response?.message || 'Có lỗi xảy ra', 'error');
      }
    } catch (err) {
      console.error('Error submitting passage:', err);
      showFeedback('Có lỗi xảy ra khi tạo/cập nhật bài đọc', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefresh = () => {
    fetchPassages();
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

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <BookOpen className="h-7 w-7 text-blue-600" />
                Quản lý bài đọc
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Quản lý các đoạn văn, bài thơ, bài văn dùng cho câu hỏi đọc hiểu
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={handleRefresh} disabled={isLoading}>
                <RefreshCcw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Làm mới
              </Button>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                Thêm bài đọc
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tìm kiếm
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="Tìm theo tiêu đề, nội dung, khối lớp hoặc bài học..."
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tổng số bài đọc</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{passages.length}</p>
              </div>
              <div className="bg-blue-100 rounded-full p-3">
                <BookOpen className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Đang hiển thị</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{filteredPassages.length}</p>
              </div>
              <div className="bg-green-100 rounded-full p-3">
                <Eye className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Đã gán bài học</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {passages.filter((p) => p.lessonId).length}
                </p>
              </div>
              <div className="bg-purple-100 rounded-full p-3">
                <BookOpen className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center justify-between">
              <p className="text-sm text-red-800">{error}</p>
              <Button variant="ghost" size="sm" onClick={clearError}>
                Đóng
              </Button>
            </div>
          </div>
        )}

        {/* Passages List */}
        {isLoading ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Đang tải bài đọc...</p>
          </div>
        ) : filteredPassages.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">
              {searchKeyword ? 'Không tìm thấy bài đọc nào' : 'Chưa có bài đọc nào'}
            </p>
            <p className="text-gray-600 mb-4">
              {searchKeyword
                ? 'Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc'
                : 'Hãy thêm bài đọc mới để bắt đầu'}
            </p>
            {!searchKeyword && (
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                Thêm bài đọc đầu tiên
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPassages.map((passage) => (
              <div
                key={passage.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow overflow-hidden"
              >
                {/* Card Header */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-3 border-b border-gray-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {passage.title}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">ID: {passage.id}</p>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4">
                  {/* Grade and Lesson Badges */}
                  <div className="mb-3 flex flex-wrap gap-2">
                    {passage.gradeName && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200">
                        🎓 {passage.gradeName}
                      </span>
                    )}
                    {passage.lessonName && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        📚 {passage.lessonName}
                      </span>
                    )}
                  </div>

                  {/* Content Preview */}
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-1">Nội dung:</p>
                    <div
                      className="text-sm text-gray-700 line-clamp-4 bg-gray-50 rounded p-2 max-h-24 overflow-hidden"
                      dangerouslySetInnerHTML={{
                        __html:
                          passage.content.length > 200
                            ? passage.content.substring(0, 200) + '...'
                            : passage.content,
                      }}
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleView(passage)}
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Xem
                    </Button>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(passage)}
                        className="text-green-600 hover:text-green-700 hover:bg-green-50"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(passage.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* View Modal */}
      {isViewModalOpen && viewingPassage && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
              onClick={() => setIsViewModalOpen(false)}
            />
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-5xl sm:w-full">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-white/20 rounded-lg p-2">
                      <BookOpen className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">Chi tiết bài đọc</h3>
                      <p className="text-sm text-blue-100 mt-0.5">Xem thông tin chi tiết của bài đọc</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsViewModalOpen(false)}
                    className="text-white/80 hover:text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="bg-gray-50 px-6 py-6 max-h-[70vh] overflow-y-auto">
                <div className="space-y-6">
                  {/* Title */}
                  <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-200">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                      <BookOpen className="h-4 w-4 text-blue-600" />
                      Tiêu đề bài đọc
                    </label>
                    <div className="bg-gray-50 rounded-lg p-4 text-base font-semibold text-gray-900 border border-gray-200">
                      {viewingPassage.title}
                    </div>
                  </div>

                  {/* Grade and Lesson Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {viewingPassage.gradeName && (
                      <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-200">
                        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                          <GraduationCap className="h-4 w-4 text-purple-600" />
                          Khối lớp
                        </label>
                        <div className="inline-flex items-center px-3 py-2 rounded-lg bg-purple-50 border border-purple-200">
                          <span className="text-sm font-medium text-purple-800">{viewingPassage.gradeName}</span>
                        </div>
                      </div>
                    )}
                    {viewingPassage.lessonName && (
                      <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-200">
                        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                          <BookOpen className="h-4 w-4 text-green-600" />
                          Bài học
                        </label>
                        <div className="inline-flex items-center px-3 py-2 rounded-lg bg-green-50 border border-green-200">
                          <span className="text-sm font-medium text-green-800">{viewingPassage.lessonName}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-200">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                      <FileText className="h-4 w-4 text-indigo-600" />
                      Nội dung bài đọc
                    </label>
                    <div className="bg-gray-50 rounded-lg p-6 border border-gray-200 max-h-[500px] overflow-y-auto">
                      <div
                        className="prose prose-sm sm:prose-base max-w-none text-gray-800 leading-relaxed"
                        style={{
                          wordBreak: 'break-word',
                          overflowWrap: 'break-word',
                        }}
                        dangerouslySetInnerHTML={{ __html: viewingPassage.content || '<p class="text-gray-500 italic">Không có nội dung</p>' }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="bg-white px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
                <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
                  Đóng
                </Button>
                <Button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    handleEdit(viewingPassage);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Chỉnh sửa
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      <PassageFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingPassage(null);
        }}
        onSubmit={handleSubmit}
        mode={formMode}
        passage={editingPassage}
        submitting={submitting}
      />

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
