import { useState, useEffect, useMemo } from 'react';
import { Snackbar, Alert } from '@mui/material';
import { X, Sparkles } from 'lucide-react';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { useGemini } from '../../../hooks/useGemini';
import { useSkills } from '../../../hooks/useSkills';
import { useLessonPlanMetadata } from '../../../hooks/useLessonPlanMetadata';
import { useLessons } from '../../../hooks/useLessons';
import { useQuestionMetadata } from '../../../hooks/useQuestionMetadata';
import { usePassages } from '../../../hooks/usePassages';
import { QuestionType } from '../../../types/question';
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
  const { skills, isLoading: isSkillsLoading, fetchSkills } = useSkills();
  const { grades, isLoading: isMetadataLoading } = useLessonPlanMetadata();
  const { lessons: availableLessons, isLoading: isLessonsLoading, fetchLessons } = useLessons();
  const { questionLevels, questionTypeDetails, isLoading: isQuestionMetadataLoading } = useQuestionMetadata();
  const { passages, isLoading: isPassagesLoading, fetchPassages } = usePassages();

  const [questionMode, setQuestionMode] = useState<'standalone' | 'passage'>('standalone');
  const [formData, setFormData] = useState<Omit<GenerateQuestionRequest, 'gradeId' | 'lessonId' | 'explanationText'>>({
    skillId: 0,
    levelId: 0,
    count: 1,
    questionType: QuestionType.MULTIPLE_CHOICE,
    passageId: undefined,
  });

  const [selectedGradeId, setSelectedGradeId] = useState<number | null>(defaultGradeId ?? null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);

  // Resolved gradeId for fetching lessons - use selectedGradeId first, then defaultGradeId
  const resolvedGradeId = useMemo(() => {
    return selectedGradeId ?? defaultGradeId ?? null;
  }, [selectedGradeId, defaultGradeId]);

  // Logic xử lý skill (giống form thủ công)
  const selectedSkill = useMemo(() => {
    if (!formData.skillId || formData.skillId === 0) return undefined;
    return skills.find((skill) => skill.id === formData.skillId);
  }, [skills, formData.skillId]);

  const skillNameNormalized = useMemo(() => {
    if (!selectedSkill) return '';
    return (selectedSkill.displayName ?? selectedSkill.name ?? '').toLowerCase();
  }, [selectedSkill]);

  const isWritingSkill = useMemo(() => {
    return skillNameNormalized.includes('viết') || skillNameNormalized.includes('writing');
  }, [skillNameNormalized]);

  // Tự động set questionType = ESSAY nếu là writing skill
  useEffect(() => {
    if (isWritingSkill && formData.questionType !== QuestionType.ESSAY) {
      setFormData((prev) => ({ ...prev, questionType: QuestionType.ESSAY }));
    }
  }, [isWritingSkill, formData.questionType]);
  const [feedback, setFeedback] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'error',
  });

  // Fetch skills and passages on mount
  useEffect(() => {
    if (isOpen) {
      fetchSkills().catch((err) => console.error('Failed to load skills', err));
      fetchPassages().catch((err) => console.error('Failed to load passages', err));
    }
  }, [isOpen, fetchSkills, fetchPassages]);

  // Fetch lessons when gradeId changes or modal opens
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    
    const gradeIdToFetch = resolvedGradeId;
    
    if (gradeIdToFetch) {
      // Fetch lessons filtered by gradeId from backend
      fetchLessons(gradeIdToFetch).catch((err) => console.error('Failed to load lessons', err));
    } else {
      // If no grade selected, fetch all lessons (or empty)
      fetchLessons().catch((err) => console.error('Failed to load lessons', err));
    }
  }, [isOpen, resolvedGradeId, fetchLessons]);

  // Filter passages by skill
  const availablePassages = useMemo(() => {
    if (!formData.skillId || formData.skillId === 0) {
      return [];
    }
    return passages.filter((passage) => passage.skillId === formData.skillId);
  }, [passages, formData.skillId]);

  // Reset passageId when switching to standalone mode
  useEffect(() => {
    if (questionMode === 'standalone' && formData.passageId) {
      setFormData((prev) => ({ ...prev, passageId: undefined }));
    }
  }, [questionMode, formData.passageId]);

  // Set default grade when grades are loaded
  useEffect(() => {
    if (grades.length > 0 && selectedGradeId === null && !defaultGradeId) {
      const gradeId = grades[0].id ?? grades[0].gradeId;
      if (gradeId) {
        setSelectedGradeId(gradeId);
      }
    }
  }, [grades, selectedGradeId, defaultGradeId]);

  // Update grade when gradeId changes
  const handleGradeChange = (gradeId: number | null) => {
    setSelectedGradeId(gradeId);
    setSelectedLessonId(null); // Reset lesson when grade changes
    // Fetch lessons for the new grade
    if (gradeId) {
      fetchLessons(gradeId).catch((err) => console.error('Failed to load lessons', err));
    } else {
      fetchLessons().catch((err) => console.error('Failed to load lessons', err));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (!formData.skillId || formData.skillId === 0) {
      showFeedback('Vui lòng chọn kỹ năng', 'warning');
      return;
    }

    if (!formData.levelId || formData.levelId === 0) {
      showFeedback('Vui lòng chọn mức độ', 'warning');
      return;
    }

    if (questionMode === 'passage' && !formData.passageId) {
      showFeedback('Vui lòng chọn bài đọc', 'warning');
      return;
    }

    if (formData.count < 1 || formData.count > 10) {
      showFeedback('Số lượng câu hỏi phải từ 1 đến 10', 'warning');
      return;
    }

    try {
      // Gửi request - AI sẽ tự động tạo explanationText
      const request: GenerateQuestionRequest = {
        skillId: formData.skillId,
        levelId: formData.levelId,
        count: formData.count,
        questionType: formData.questionType,
        gradeId: selectedGradeId ?? undefined,
        lessonId: selectedLessonId ?? undefined,
        // Không truyền explanationText - để AI tự động tạo
        passageId: questionMode === 'passage' ? formData.passageId : undefined,
      };
      
      await generateQuestions(request);
      if (onSuccess) {
        onSuccess();
      }
      onClose();
      // Reset form but keep selected grade
      setFormData({
        skillId: 0,
        levelId: 0,
        count: 1,
        questionType: QuestionType.MULTIPLE_CHOICE,
        passageId: undefined,
      });
      setQuestionMode('standalone');
      setSelectedLessonId(null);
      showFeedback('Đã gửi yêu cầu tạo câu hỏi AI', 'success');
    } catch (err) {
      console.error('Error generating questions:', err);
      // Error is handled by useGemini hook
      showFeedback('Không thể tạo câu hỏi, vui lòng thử lại', 'error');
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
              {/* Mode Selection - Giống form thủ công */}
              <div className="flex gap-3 mb-4">
                <button
                  type="button"
                  onClick={() => setQuestionMode('standalone')}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
                    questionMode === 'standalone'
                      ? 'border-blue-500 bg-white shadow-sm'
                      : 'border-transparent bg-white/70 hover:border-blue-200'
                  }`}
                >
                  <p className="text-sm font-semibold text-gray-900">Tạo câu hỏi riêng biệt</p>
                  <p className="text-xs text-gray-500 mt-1">Tạo câu hỏi độc lập không gắn với bài đọc</p>
                </button>
                <button
                  type="button"
                  onClick={() => setQuestionMode('passage')}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
                    questionMode === 'passage'
                      ? 'border-blue-500 bg-white shadow-sm'
                      : 'border-transparent bg-white/70 hover:border-blue-200'
                  }`}
                >
                  <p className="text-sm font-semibold text-gray-900">Tạo câu hỏi cho bài đọc</p>
                  <p className="text-xs text-gray-500 mt-1">Tạo câu hỏi dựa trên bài đọc có sẵn</p>
                </button>
              </div>

              {/* Passage Selection - Chỉ hiển thị khi ở passage mode */}
              {questionMode === 'passage' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bài đọc <span className="text-red-500">*</span>
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={formData.passageId || ''}
                    onChange={(e) => {
                      const passageId = e.target.value ? Number(e.target.value) : undefined;
                      setFormData((prev) => ({ ...prev, passageId }));
                    }}
                    disabled={isPassagesLoading || !formData.skillId || availablePassages.length === 0}
                    required={questionMode === 'passage'}
                  >
                    <option value="">
                      {!formData.skillId
                        ? 'Vui lòng chọn kỹ năng trước'
                        : availablePassages.length === 0
                        ? 'Không có bài đọc nào cho kỹ năng này'
                        : 'Chọn bài đọc'}
                    </option>
                    {availablePassages.map((passage) => (
                      <option key={passage.id} value={passage.id}>
                        {passage.title || `Bài đọc ${passage.id}`}
                      </option>
                    ))}
                  </select>
                  {formData.skillId && availablePassages.length === 0 && !isPassagesLoading && (
                    <p className="mt-1 text-xs text-orange-500">
                      Không có bài đọc nào cho kỹ năng này. Vui lòng tạo bài đọc trước.
                    </p>
                  )}
                </div>
              )}

              {/* Skill Selection - Giống form thủ công */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kỹ năng <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  value={formData.skillId || ''}
                  onChange={(e) => {
                    const nextValue = e.target.value ? Number(e.target.value) : 0;
                    const matchedSkill = skills.find((skill) => skill.id === nextValue);
                    const normalized = (matchedSkill?.displayName ?? matchedSkill?.name ?? '').toLowerCase();
                    const isWriting = normalized.includes('viết') || normalized.includes('writing');
                    
                    setFormData((prev) => ({
                      ...prev,
                      skillId: nextValue,
                      questionType: isWriting ? QuestionType.ESSAY : prev.questionType,
                    }));
                  }}
                  disabled={isSkillsLoading || skills.length === 0}
                  required
                >
                  <option value="">{isSkillsLoading ? 'Đang tải...' : 'Chọn kỹ năng'}</option>
                  {skills.map((skill) => (
                    <option key={skill.id} value={skill.id}>
                      {skill.displayName ?? skill.name}
                    </option>
                  ))}
                </select>
                {isWritingSkill && (
                  <p className="mt-1 text-xs text-emerald-600">
                    Kỹ năng viết yêu cầu dạng câu hỏi <strong>Tự luận</strong> và sử dụng trình soạn thảo văn bản.
                  </p>
                )}
              </div>

              {/* Question Type - Giống form thủ công */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Loại câu hỏi <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                  value={formData.questionType}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, questionType: e.target.value as QuestionType }));
                  }}
                  required
                  disabled={isWritingSkill}
                >
                  <option value="">Chọn loại câu hỏi</option>
                  {questionTypeDetails && questionTypeDetails.length > 0 ? (
                    questionTypeDetails.map((type) => (
                      <option key={type.name} value={type.name}>
                        {type.displayName}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>Đang tải...</option>
                  )}
                </select>
                {questionTypeDetails.length === 0 && (
                  <p className="mt-1 text-xs text-gray-500">Không có loại câu hỏi nào</p>
                )}
                {isWritingSkill && (
                  <p className="mt-1 text-xs text-gray-500">
                    Loại câu hỏi được cố định là <strong>Tự luận</strong> cho kỹ năng Viết.
                  </p>
                )}
              </div>

              {/* Level - Giống form thủ công */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mức độ <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={formData.levelId && formData.levelId > 0 ? formData.levelId : ''}
                  onChange={(e) => {
                    const levelId = e.target.value ? parseInt(e.target.value) : 0;
                    setFormData((prev) => ({ ...prev, levelId }));
                  }}
                  disabled={isQuestionMetadataLoading || !questionLevels || questionLevels.length === 0}
                  required
                >
                  <option value="">Chọn mức độ</option>
                  {questionLevels && questionLevels.length > 0 ? (
                    questionLevels
                      .filter(level => !level.isDeleted && level.isActive)
                      .map((level) => (
                        <option key={level.id} value={level.id}>
                          {level.name}
                        </option>
                      ))
                  ) : (
                    <option value="" disabled>Đang tải...</option>
                  )}
                </select>
                {questionLevels.length === 0 && !isQuestionMetadataLoading && (
                  <p className="mt-1 text-xs text-gray-500">Không có mức độ nào</p>
                )}
              </div>

              {/* Grade - Giống form thủ công */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Khối lớp
                </label>
                {defaultGradeId ? (
                  <div className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
                    {grades.find((g) => Number(g.id ?? g.gradeId) === Number(defaultGradeId))?.name ?? 
                     grades.find((g) => Number(g.id ?? g.gradeId) === Number(defaultGradeId))?.gradeName ?? 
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
                  >
                    <option value="">Chọn khối lớp (tùy chọn)</option>
                    {grades && grades.length > 0 ? (
                      grades.map((grade) => (
                        <option key={grade.id ?? grade.gradeId} value={grade.id ?? grade.gradeId}>
                          {grade.name ?? grade.gradeName}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>Đang tải...</option>
                    )}
                  </select>
                )}
                {!isMetadataLoading && (!grades || grades.length === 0) && !defaultGradeId && (
                  <p className="mt-1 text-xs text-orange-500">
                    Không tìm thấy khối lớp nào. Vui lòng kiểm tra dữ liệu chương trình học.
                  </p>
                )}
              </div>

              {/* Lesson - Giống form thủ công */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bài học
                </label>
                <select
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={selectedLessonId ?? ''}
                  onChange={(e) => {
                    const lessonId = e.target.value ? parseInt(e.target.value, 10) : null;
                    setSelectedLessonId(lessonId);
                  }}
                  disabled={isLessonsLoading || !resolvedGradeId || availableLessons.length === 0}
                >
                  <option value="">
                    {!resolvedGradeId
                      ? 'Vui lòng chọn khối lớp trước'
                      : availableLessons.length === 0
                      ? 'Không có bài học nào'
                      : 'Chọn bài học (tùy chọn)'}
                  </option>
                  {availableLessons.map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>
                      {lesson.lessonName}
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
                disabled={isGenerating || !formData.skillId || formData.skillId === 0 || !formData.levelId || formData.levelId === 0 || formData.count < 1 || formData.count > 10}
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

