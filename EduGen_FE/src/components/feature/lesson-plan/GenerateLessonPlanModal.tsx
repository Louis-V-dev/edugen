import { useState, useEffect, useMemo } from 'react';
import { Snackbar, Alert } from '@mui/material';
import { X, Sparkles } from 'lucide-react';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { useGemini } from '../../../hooks/useGemini';
import { useLessonPlanMetadata } from '../../../hooks/useLessonPlanMetadata';
import type { GenerateLessonPlanRequest } from '../../../types/gemini';

interface GenerateLessonPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (lessonPlanId: string) => void;
  defaultGradeId?: number | null;
}

export const GenerateLessonPlanModal: React.FC<GenerateLessonPlanModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  defaultGradeId,
}) => {
  const { 
    generateLessonPlan, 
    isGeneratingLessonPlan, 
    lessonPlanError, 
    clearLessonPlanError 
  } = useGemini();
  const { grades, lessons, isLoading: isMetadataLoading } = useLessonPlanMetadata();

  const [formData, setFormData] = useState<GenerateLessonPlanRequest>({
    gradeId: 0,
    lessonId: 0,
    duration: 45,
    students: 30,
    subject: 'Ngữ văn',
  });

  const [selectedGradeId, setSelectedGradeId] = useState<number | null>(defaultGradeId ?? null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);

  // Filter lessons based on selected grade
  const resolvedGradeId = selectedGradeId ?? defaultGradeId;

  const availableLessons = useMemo(() => {
    if (!resolvedGradeId) {
      return [];
    }
    return lessons.filter((lesson) => {
      const lessonGradeId = typeof lesson.gradeId === 'number' ? lesson.gradeId : Number(lesson.gradeId);
      return lessonGradeId === Number(resolvedGradeId);
    });
  }, [lessons, resolvedGradeId]);

  const [feedback, setFeedback] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'error',
  });

  // Set default grade
  useEffect(() => {
    if (grades.length > 0 && selectedGradeId === null) {
      const gradeId = defaultGradeId ?? grades[0].id;
      setSelectedGradeId(gradeId);
      setFormData(prev => ({ ...prev, gradeId: Number(gradeId) }));
    }
  }, [grades, selectedGradeId, defaultGradeId]);

  // Update gradeId in formData when selectedGradeId changes
  useEffect(() => {
    if (selectedGradeId) {
      setFormData(prev => ({ ...prev, gradeId: Number(selectedGradeId) }));
    }
  }, [selectedGradeId]);

  // Update lessonId in formData when selectedLessonId changes
  useEffect(() => {
    if (selectedLessonId) {
      setFormData(prev => ({ ...prev, lessonId: Number(selectedLessonId) }));
    }
  }, [selectedLessonId]);

  // Reset lesson when grade changes
  const handleGradeChange = (gradeId: number | null) => {
    setSelectedGradeId(gradeId);
    setSelectedLessonId(null);
    setFormData(prev => ({ ...prev, gradeId: gradeId ? Number(gradeId) : 0, lessonId: 0 }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearLessonPlanError();

    if (!formData.gradeId || formData.gradeId === 0) {
      showFeedback('Vui lòng chọn khối lớp', 'warning');
      return;
    }

    if (!formData.lessonId || formData.lessonId === 0) {
      showFeedback('Vui lòng chọn bài học', 'warning');
      return;
    }

    if (formData.duration && (formData.duration < 1 || formData.duration > 180)) {
      showFeedback('Thời lượng phải từ 1 đến 180 phút', 'warning');
      return;
    }

    if (formData.students && (formData.students < 1 || formData.students > 60)) {
      showFeedback('Số lượng học sinh phải từ 1 đến 60', 'warning');
      return;
    }

    try {
      const response = await generateLessonPlan(formData);
      if (response.success && response.data?.id) {
        if (onSuccess) {
          onSuccess(response.data.id);
        }
      }
      onClose();
      // Reset form but keep selected grade
      setFormData({
        gradeId: selectedGradeId ? Number(selectedGradeId) : 0,
        lessonId: 0,
        duration: 45,
        students: 30,
        subject: 'Ngữ văn',
      });
      setSelectedLessonId(null);
      showFeedback('Đã tạo giáo án bằng AI thành công', 'success');
    } catch (err) {
      console.error('Error generating lesson plan:', err);
      showFeedback('Không thể tạo giáo án, vui lòng thử lại', 'error');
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose} />

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form onSubmit={handleSubmit}>
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-500 to-blue-500 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-white" />
                <h3 className="text-lg font-semibold text-white">Tạo Giáo Án bằng AI</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-white hover:text-gray-200 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Body */}
            <div className="px-6 py-4 space-y-4">
              {/* Grade Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Khối lớp <span className="text-red-500">*</span>
                </label>
                {defaultGradeId ? (
                  <div className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
                    {grades.find((g) => Number(g.id) === Number(defaultGradeId))?.name ?? 
                     `Khối ${defaultGradeId}`}
                  </div>
                ) : (
                  <select
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={selectedGradeId ?? ''}
                    onChange={(e) => {
                      const gradeId = e.target.value ? parseInt(e.target.value) : null;
                      handleGradeChange(gradeId);
                    }}
                    disabled={isMetadataLoading}
                    required
                  >
                    <option value="">Chọn khối lớp</option>
                    {grades && grades.length > 0 ? (
                      grades.map((grade) => (
                        <option key={grade.id} value={grade.id}>
                          {grade.name}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>Đang tải...</option>
                    )}
                  </select>
                )}
              </div>

              {/* Lesson Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bài học <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={selectedLessonId ?? ''}
                  onChange={(e) => {
                    const lessonId = e.target.value ? parseInt(e.target.value, 10) : null;
                    setSelectedLessonId(lessonId);
                    setFormData(prev => ({ ...prev, lessonId: lessonId ? Number(lessonId) : 0 }));
                  }}
                  disabled={isMetadataLoading || !resolvedGradeId || availableLessons.length === 0}
                  required
                >
                  <option value="">
                    {!resolvedGradeId
                      ? 'Vui lòng chọn khối lớp trước'
                      : availableLessons.length === 0
                      ? 'Không có bài học nào'
                      : 'Chọn bài học'}
                  </option>
                  {availableLessons.map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>
                      {lesson.lessonName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Duration */}
              <div>
                <Input
                  label="Thời lượng (phút)"
                  type="number"
                  min={1}
                  max={180}
                  value={formData.duration}
                  onChange={(e) => setFormData(prev => ({ ...prev, duration: Number(e.target.value) || 45 }))}
                  helperText="Nhập thời lượng giáo án (1-180 phút)"
                />
              </div>

              {/* Students */}
              <div>
                <Input
                  label="Số lượng học sinh"
                  type="number"
                  min={1}
                  max={60}
                  value={formData.students}
                  onChange={(e) => setFormData(prev => ({ ...prev, students: Number(e.target.value) || 30 }))}
                  helperText="Nhập số lượng học sinh (1-60)"
                />
              </div>

              {/* Subject */}
              <div>
                <Input
                  label="Môn học"
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value || 'Ngữ văn' }))}
                  helperText="Môn học (mặc định: Ngữ văn)"
                />
              </div>

              {/* Error Message */}
              {lessonPlanError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  <p className="text-sm">{lessonPlanError}</p>
                  <Button
                    variant="ghost"
                    onClick={clearLessonPlanError}
                    className="mt-2 text-sm"
                    type="button"
                  >
                    Đóng
                  </Button>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isGeneratingLessonPlan}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={isGeneratingLessonPlan || !formData.gradeId || formData.gradeId === 0 || !formData.lessonId || formData.lessonId === 0}
                loading={isGeneratingLessonPlan}
                className="flex items-center gap-2"
              >
                <Sparkles className="h-4 w-4" />
                {isGeneratingLessonPlan ? 'Đang tạo giáo án...' : 'Tạo giáo án'}
              </Button>
            </div>
          </form>
        </div>
      </div>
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

