import { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { useGemini } from '../../../hooks/useGemini';
import { useLessons } from '../../../hooks/useLessons';
import { useGrades } from '../../../hooks/useGrades';
import { DifficultyLevel, DIFFICULTY_LEVEL_OPTIONS } from '../../../types/level';
import { QuestionType, QUESTION_TYPE_OPTIONS } from '../../../types/question';
import type { GenerateQuestionRequest } from '../../../types/gemini';

interface GenerateQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  defaultGradeId?: number | null;
}

export const GenerateQuestionModal: React.FC<GenerateQuestionModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  defaultGradeId,
}) => {
  const { generateQuestions, isGenerating, error, clearError } = useGemini();
  const { grades, fetchGrades, isLoading: isGradesLoading } = useGrades();
  const { lessons, fetchLessons, isLoading: isLessonsLoading } = useLessons();

  const [formData, setFormData] = useState<Omit<GenerateQuestionRequest, 'gradeId' | 'lessonId'>>({
    difficulty: DifficultyLevel.THONG_HIEU,
    count: 1,
    questionType: QuestionType.MULTIPLE_CHOICE,
  });

  const [selectedGradeId, setSelectedGradeId] = useState<number | null>(defaultGradeId ?? null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);

  // Fetch grades on mount
  useEffect(() => {
    if (isOpen) {
      fetchGrades().catch((err) => console.error('Failed to load grades', err));
    }
  }, [isOpen, fetchGrades]);

  // Set default grade
  useEffect(() => {
    if (grades.length > 0 && selectedGradeId === null) {
      const gradeId = defaultGradeId ?? grades[0].gradeId;
      setSelectedGradeId(gradeId);
    }
  }, [grades, selectedGradeId, defaultGradeId]);

  // Fetch lessons when grade changes
  useEffect(() => {
    if (selectedGradeId !== null) {
      fetchLessons(selectedGradeId).catch((err) => console.error('Failed to load lessons', err));
    }
  }, [selectedGradeId, fetchLessons]);

  // Filter lessons by selected grade
  const availableLessons = lessons.filter((lesson) => lesson.gradeId === selectedGradeId);

  // Update grade when gradeId changes
  const handleGradeChange = (gradeId: number | null) => {
    setSelectedGradeId(gradeId);
    setSelectedLessonId(null); // Reset lesson when grade changes
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (!selectedGradeId) {
      alert('Vui lòng chọn khối lớp');
      return;
    }

    if (!selectedLessonId) {
      alert('Vui lòng chọn bài học');
      return;
    }

    if (formData.count < 1 || formData.count > 10) {
      alert('Số lượng câu hỏi phải từ 1 đến 10');
      return;
    }

    try {
      // Gửi request với gradeId và lessonId (BE sẽ tự động lấy grade level và topic)
      const request: GenerateQuestionRequest = {
        ...formData,
        gradeId: selectedGradeId,
        lessonId: selectedLessonId,
      };
      
      await generateQuestions(request);
      if (onSuccess) {
        onSuccess();
      }
      onClose();
      // Reset form but keep selected grade
      setFormData({
        difficulty: DifficultyLevel.THONG_HIEU,
        count: 1,
        questionType: QuestionType.MULTIPLE_CHOICE,
      });
      setSelectedLessonId(null);
    } catch (err) {
      console.error('Error generating questions:', err);
      // Error is handled by useGemini hook
    }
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
                <h3 className="text-lg font-semibold text-white">Generate Câu Hỏi bằng AI</h3>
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
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={selectedGradeId ?? ''}
                  onChange={(e) => handleGradeChange(e.target.value ? Number(e.target.value) : null)}
                  disabled={isGradesLoading || grades.length === 0}
                  required
                >
                  <option value="">-- Chọn khối lớp --</option>
                  {grades.map((grade) => (
                    <option key={grade.gradeId} value={grade.gradeId}>
                      {grade.gradeName} (Khối {grade.gradeLevel})
                    </option>
                  ))}
                </select>
              </div>

              {/* Lesson Selection (Topic) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bài học (Topic) <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={selectedLessonId ?? ''}
                  onChange={(e) => setSelectedLessonId(e.target.value ? Number(e.target.value) : null)}
                  disabled={isLessonsLoading || !selectedGradeId || availableLessons.length === 0}
                  required
                >
                  <option value="">-- Chọn bài học --</option>
                  {availableLessons.map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>
                      {lesson.lessonName}
                    </option>
                  ))}
                </select>
                {selectedGradeId && availableLessons.length === 0 && !isLessonsLoading && (
                  <p className="mt-1 text-sm text-gray-500">Không có bài học nào cho khối lớp này</p>
                )}
              </div>

              {/* Difficulty Level */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mức độ <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={formData.difficulty}
                  onChange={(e) => setFormData((prev) => ({ ...prev, difficulty: e.target.value as DifficultyLevel }))}
                  required
                >
                  {DIFFICULTY_LEVEL_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Question Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Loại câu hỏi <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={formData.questionType}
                  onChange={(e) => setFormData((prev) => ({ ...prev, questionType: e.target.value as QuestionType }))}
                  required
                >
                  {QUESTION_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Count */}
              <div>
                <Input
                  label="Số lượng câu hỏi"
                  type="number"
                  min={1}
                  max={10}
                  value={formData.count}
                  onChange={(e) => setFormData((prev) => ({ ...prev, count: Number(e.target.value) || 1 }))}
                  required
                  helperText="Nhập số lượng câu hỏi cần generate (1-10)"
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  <p className="text-sm">{error}</p>
                  <Button
                    variant="ghost"
                    onClick={clearError}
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
                disabled={isGenerating}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={isGenerating || !selectedGradeId || !selectedLessonId || formData.count < 1 || formData.count > 10}
                loading={isGenerating}
                className="flex items-center gap-2"
              >
                <Sparkles className="h-4 w-4" />
                {isGenerating ? 'Đang generate...' : 'Generate'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

