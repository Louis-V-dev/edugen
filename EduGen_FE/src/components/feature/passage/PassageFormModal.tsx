import { useEffect, useState, useRef } from 'react';
import { X, Save, BookOpen, GraduationCap, FileText } from 'lucide-react';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { QuillEditor } from '../../common/QuillEditor';
import { useLessons } from '../../../hooks/useLessons';
import { useGrades } from '../../../hooks/useGrades';
import type { Passage } from '../../../types';
import { Snackbar, Alert } from '@mui/material';

interface PassageFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; content: string; gradeId: number; lessonId: number }) => Promise<void>;
  mode: 'create' | 'edit';
  passage?: Passage | null;
  submitting: boolean;
}

export const PassageFormModal: React.FC<PassageFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  mode,
  passage,
  submitting,
}) => {
  const { lessons, isLoading: isLessonsLoading, fetchLessons, fetchLesson } = useLessons();
  const { grades, isLoading: isGradesLoading, fetchGrades } = useGrades();
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    gradeId: undefined as number | undefined,
    lessonId: undefined as number | undefined,
  });
  
  const [validationError, setValidationError] = useState<string>('');
  const [feedback, setFeedback] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'error',
  });

  // Track if form has been initialized for this modal session
  const initializedRef = useRef(false);
  const prevPassageIdRef = useRef<number | null>(null);

  // Fetch grades when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchGrades();
    }
  }, [isOpen, fetchGrades]);

  // Initialize form data when modal opens or passage changes
  useEffect(() => {
    if (!isOpen) {
      // Reset when modal closes
      initializedRef.current = false;
      prevPassageIdRef.current = null;
      setFormData({
        title: '',
        content: '',
        gradeId: undefined,
        lessonId: undefined,
      });
      setValidationError('');
      return;
    }

    // Check if this is a new modal session (different passage or mode)
    const currentPassageId = passage?.id ?? null;
    const isNewSession = !initializedRef.current || 
                         prevPassageIdRef.current !== currentPassageId ||
                         (mode === 'create' && prevPassageIdRef.current !== null);

    if (!isNewSession) {
      // Already initialized for this session, don't reset
      return;
    }

    // Mark as initialized
    initializedRef.current = true;
    prevPassageIdRef.current = currentPassageId;

    if (mode === 'edit' && passage) {
      // In edit mode, use gradeId from passage if available, otherwise fetch lesson
      if (passage.gradeId) {
        // Use gradeId directly from passage
        setFormData({
          title: passage.title || '',
          content: passage.content || '',
          gradeId: passage.gradeId,
          lessonId: passage.lessonId || undefined,
        });
        // Fetch lessons for that grade
        fetchLessons(passage.gradeId);
      } else if (passage.lessonId) {
        // Fallback: fetch lesson to get gradeId if gradeId is not available
        fetchLesson(passage.lessonId).then((lesson) => {
          if (lesson) {
            setFormData({
              title: passage.title || '',
              content: passage.content || '',
              gradeId: lesson.gradeId,
              lessonId: passage.lessonId || undefined,
            });
            // Fetch lessons for that grade
            fetchLessons(lesson.gradeId);
          } else {
            setFormData({
              title: passage.title || '',
              content: passage.content || '',
              gradeId: undefined,
              lessonId: undefined,
            });
          }
        });
      } else {
        setFormData({
          title: passage.title || '',
          content: passage.content || '',
          gradeId: undefined,
          lessonId: undefined,
        });
      }
    } else {
      // Create mode - reset form
      setFormData({
        title: '',
        content: '',
        gradeId: undefined,
        lessonId: undefined,
      });
    }
    setValidationError('');
  }, [isOpen, mode, passage?.id, fetchLesson, fetchLessons]);

  // Fetch lessons when gradeId changes (only when user manually changes it)
  useEffect(() => {
    if (!isOpen || !formData.gradeId || !initializedRef.current) {
      return;
    }

    // Fetch lessons for selected grade
    fetchLessons(formData.gradeId);
  }, [formData.gradeId, isOpen, fetchLessons]);

  const handleChange = (field: 'title' | 'content' | 'gradeId' | 'lessonId', value: any) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };
      // If gradeId changes, reset lessonId
      if (field === 'gradeId') {
        newData.lessonId = undefined;
      }
      return newData;
    });
    if (validationError) {
      setValidationError('');
    }
  };

  const showFeedback = (
    message: string,
    severity: 'success' | 'error' | 'info' | 'warning' = 'error',
  ) => {
    setFeedback({ open: true, message, severity });
  };

  const handleFeedbackClose = () => {
    setFeedback((prev) => ({ ...prev, open: false }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    // Validation
    if (!formData.title.trim()) {
      setValidationError('Vui lòng nhập tiêu đề bài đọc');
      showFeedback('Vui lòng nhập tiêu đề bài đọc', 'warning');
      return;
    }

    if (formData.title.trim().length < 3) {
      setValidationError('Tiêu đề phải có ít nhất 3 ký tự');
      showFeedback('Tiêu đề phải có ít nhất 3 ký tự', 'warning');
      return;
    }

    if (!formData.content.trim()) {
      setValidationError('Vui lòng nhập nội dung bài đọc');
      showFeedback('Vui lòng nhập nội dung bài đọc', 'warning');
      return;
    }

    // Remove HTML tags for length check
    const textContent = formData.content.replace(/<[^>]*>/g, '').trim();
    if (textContent.length < 10) {
      setValidationError('Nội dung bài đọc phải có ít nhất 10 ký tự');
      showFeedback('Nội dung bài đọc phải có ít nhất 10 ký tự', 'warning');
      return;
    }

    if (!formData.gradeId) {
      setValidationError('Vui lòng chọn khối lớp');
      showFeedback('Vui lòng chọn khối lớp', 'warning');
      return;
    }

    if (!formData.lessonId) {
      setValidationError('Vui lòng chọn bài học');
      showFeedback('Vui lòng chọn bài học', 'warning');
      return;
    }

    await onSubmit({
      title: formData.title.trim(),
      content: formData.content,
      gradeId: formData.gradeId!,
      lessonId: formData.lessonId!,
    });
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
          <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose} />

          <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-5xl sm:w-full">
            <form onSubmit={handleSubmit}>
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-white/20 rounded-lg p-2">
                      <FileText className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">
                        {mode === 'create' ? 'Thêm bài đọc mới' : 'Chỉnh sửa bài đọc'}
                      </h3>
                      <p className="text-sm text-blue-100 mt-0.5">
                        {mode === 'create'
                          ? 'Tạo bài đọc mới để sử dụng cho câu hỏi đọc hiểu'
                          : 'Cập nhật thông tin bài đọc'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="text-white/80 hover:text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="px-6 py-6 max-h-[70vh] overflow-y-auto bg-gray-50">
                <div className="space-y-6">
                  {/* Title */}
                  <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-200">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                      <BookOpen className="h-4 w-4 text-blue-600" />
                      Tiêu đề bài đọc <span className="text-red-500">*</span>
                    </label>
                    <Input
                      value={formData.title}
                      onChange={(e) => handleChange('title', e.target.value)}
                      placeholder="Nhập tiêu đề bài đọc (ví dụ: Bài thơ 'Quê hương' - Tế Hanh)"
                      required
                      className={validationError && !formData.title.trim() ? 'border-red-300 focus:ring-red-500' : ''}
                    />
                    {validationError && !formData.title.trim() && (
                      <p className="mt-1 text-xs text-red-600">{validationError}</p>
                    )}
                    <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                      <span className="font-medium">{formData.title.length}</span>
                      <span>/200 ký tự</span>
                    </p>
                  </div>

                  {/* Grade and Lesson Selection */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Grade */}
                    <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-200">
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                        <GraduationCap className="h-4 w-4 text-purple-600" />
                        Khối lớp <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.gradeId ? String(formData.gradeId) : ''}
                        onChange={(e) => {
                          const value = e.target.value ? Number(e.target.value) : undefined;
                          handleChange('gradeId', value);
                        }}
                        className={`w-full border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500 transition-colors ${
                          validationError && !formData.gradeId ? 'border-red-300' : 'border-gray-300'
                        }`}
                        disabled={isGradesLoading}
                        required
                      >
                        <option value="">{isGradesLoading ? 'Đang tải...' : 'Chọn khối lớp'}</option>
                        {grades.map((grade) => (
                          <option key={grade.gradeId} value={grade.gradeId}>
                            {grade.gradeName}
                          </option>
                        ))}
                      </select>
                      {validationError && !formData.gradeId && (
                        <p className="mt-1 text-xs text-red-600">{validationError}</p>
                      )}
                      <p className="mt-2 text-xs text-gray-500">
                        Chọn khối lớp để hiển thị danh sách bài học
                      </p>
                    </div>

                    {/* Lesson */}
                    <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-200">
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                        <BookOpen className="h-4 w-4 text-green-600" />
                        Bài học <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.lessonId ?? ''}
                        onChange={(e) => {
                          const value = e.target.value ? Number(e.target.value) : undefined;
                          handleChange('lessonId', value);
                        }}
                        className={`w-full border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500 transition-colors ${
                          validationError && !formData.lessonId ? 'border-red-300' : 'border-gray-300'
                        }`}
                        disabled={isLessonsLoading || !formData.gradeId}
                        required
                      >
                        <option value="">
                          {!formData.gradeId
                            ? 'Vui lòng chọn khối lớp trước'
                            : isLessonsLoading
                            ? 'Đang tải...'
                            : lessons.length === 0
                            ? 'Không có bài học nào'
                            : 'Chọn bài học'}
                        </option>
                        {lessons.map((lesson) => (
                          <option key={lesson.id} value={lesson.id}>
                            {lesson.lessonName}
                          </option>
                        ))}
                      </select>
                      {validationError && !formData.lessonId && (
                        <p className="mt-1 text-xs text-red-600">{validationError}</p>
                      )}
                      <p className="mt-2 text-xs text-gray-500">
                        Mỗi bài đọc phải thuộc về một bài học cụ thể
                      </p>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-200">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                      <FileText className="h-4 w-4 text-indigo-600" />
                      Nội dung bài đọc <span className="text-red-500">*</span>
                    </label>
                    <div className="border border-gray-300 rounded-lg overflow-hidden">
                      <QuillEditor
                        value={formData.content}
                        onChange={(content) => handleChange('content', content)}
                        placeholder="Nhập nội dung bài đọc... Bạn có thể sử dụng các công cụ định dạng để làm nổi bật nội dung."
                        height={400}
                      />
                    </div>
                    {validationError && (!formData.content.trim() || formData.content.replace(/<[^>]*>/g, '').trim().length < 10) && (
                      <p className="mt-2 text-xs text-red-600">{validationError}</p>
                    )}
                    <p className="mt-2 text-xs text-gray-500">
                      Sử dụng trình soạn thảo để định dạng nội dung (in đậm, in nghiêng, gạch chân, danh sách, v.v.)
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="bg-white px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={submitting}
                  className="px-6"
                >
                  Hủy
                </Button>
                <Button 
                  type="submit" 
                  disabled={submitting} 
                  className="flex items-center gap-2 px-6 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Save className="h-4 w-4" />
                  {submitting ? 'Đang lưu...' : mode === 'create' ? 'Tạo mới' : 'Cập nhật'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>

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
    </>
  );
};
