import { useEffect, useState, useMemo } from 'react';
import { X, Plus, Trash2, Save, CheckCircle2, XCircle } from 'lucide-react';
import { Snackbar, Alert, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { ImageUpload } from '../../common/ImageUpload';
import { useCloudinary } from '../../../hooks/useCloudinary';
import { useLessonPlanMetadata } from '../../../hooks/useLessonPlanMetadata';
import { useSkills } from '../../../hooks/useSkills';
import { usePassages } from '../../../hooks/usePassages';
import type { Question, QuestionForm, LevelResponse, QuestionTypeDetail } from '../../../types';
import { PassageQuestionBuilderModal } from './PassageQuestionBuilderModal';

interface QuestionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: QuestionForm) => Promise<void>;
  mode: 'create' | 'edit';
  question?: Question | null;
  submitting: boolean;
  questionLevels: LevelResponse[];
  questionTypeDetails: QuestionTypeDetail[];
  defaultGradeId?: number | null;
  defaultLessonId?: number | null;
  defaultLevelId?: number | null;
  defaultQuestionType?: string | null;
  defaultPassageId?: number | null;
  defaultSkillId?: number | null;
  onBulkCreateSuccess?: (count: number) => void;
  onApprove?: (questionId: number) => Promise<void>; // Callback để duyệt câu hỏi
  onReject?: (questionId: number) => Promise<void>; // Callback để từ chối câu hỏi
}

export const QuestionFormModal: React.FC<QuestionFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  mode,
  question,
  submitting,
  questionLevels,
  questionTypeDetails,
  defaultGradeId,
  defaultLessonId,
  defaultLevelId,
  defaultQuestionType,
  defaultPassageId,
  defaultSkillId,
  onBulkCreateSuccess,
  onApprove,
  onReject,
}) => {
  const { upload, isUploading } = useCloudinary();
  const { grades, lessons, isLoading: isMetadataLoading } = useLessonPlanMetadata();
  const { skills, isLoading: isSkillsLoading, fetchSkills } = useSkills();
  const { passages, isLoading: isPassagesLoading, fetchPassages } = usePassages();
  const [formData, setFormData] = useState<QuestionForm>({
    questionType: '',
    questionText: '',
    explanationText: '',
    imgUrl: '',
    levelId: 0,
    gradeId: undefined,
    lessonId: undefined,
    skillId: undefined,
    passageId: undefined,
    options: [],
  });
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string>('');
  const [questionMode, setQuestionMode] = useState<'standalone' | 'passage'>('standalone');
  const [isPassageBuilderOpen, setIsPassageBuilderOpen] = useState(false);
  const [hasUserClosedPassageBuilder, setHasUserClosedPassageBuilder] = useState(false);
  const [feedback, setFeedback] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'error',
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

  // Filter lessons based on selected grade
  const resolvedGradeId = formData.gradeId ?? defaultGradeId;

  const availableLessons = useMemo(() => {
    if (!resolvedGradeId) {
      return [];
    }
    return lessons.filter((lesson) => Number(lesson.gradeId) === Number(resolvedGradeId));
  }, [lessons, resolvedGradeId]);

  const resolvedLessonId = formData.lessonId ?? defaultLessonId ?? undefined;

  const selectedLessonLabel = useMemo(() => {
    if (!resolvedLessonId) {
      return '';
    }
    const matchedLesson = lessons.find((lesson) => Number(lesson.id ?? lesson.lessonId) === Number(resolvedLessonId));
    return matchedLesson?.lessonName ?? `Bài học ${resolvedLessonId}`;
  }, [lessons, resolvedLessonId]);

  const selectedSkill = useMemo(() => {
    if (!formData.skillId) return undefined;
    return skills.find((skill) => skill.id === formData.skillId);
  }, [skills, formData.skillId]);

  const skillNameNormalized = useMemo(() => {
    if (!selectedSkill) return '';
    return (selectedSkill.displayName ?? selectedSkill.name ?? '').toLowerCase();
  }, [selectedSkill]);

  const isWritingSkill = useMemo(() => {
    return skillNameNormalized.includes('viết') || skillNameNormalized.includes('writing');
  }, [skillNameNormalized]);

  const isReadingSkill = useMemo(() => {
    return skillNameNormalized.includes('đọc') || skillNameNormalized.includes('reading');
  }, [skillNameNormalized]);

  const selectedQuestionTypeDetail = useMemo(
    () => questionTypeDetails.find((type) => type.name === formData.questionType),
    [questionTypeDetails, formData.questionType],
  );

  // Convert defaultQuestionType (could be display name) to internal name
  const resolvedQuestionType = useMemo(() => {
    if (!defaultQuestionType) {
      console.log('🔍 resolvedQuestionType: no defaultQuestionType provided');
      return undefined;
    }
    console.log('🔍 resolvedQuestionType: defaultQuestionType =', defaultQuestionType);
    // First, try to find by internal name
    const byName = questionTypeDetails.find((type) => type.name === defaultQuestionType);
    if (byName) {
      console.log('✅ Found by internal name:', byName.name);
      return byName.name;
    }
    // Then, try to find by display name
    const byDisplayName = questionTypeDetails.find((type) => type.displayName === defaultQuestionType);
    if (byDisplayName) {
      console.log('✅ Found by display name:', byDisplayName.name, '(from display name:', byDisplayName.displayName, ')');
      return byDisplayName.name;
    }
    // If not found, return the original value (might be correct already)
    console.log('⚠️ Not found in questionTypeDetails, using original value:', defaultQuestionType);
    return defaultQuestionType;
  }, [defaultQuestionType, questionTypeDetails]);

  const fallbackPassage = useMemo(() => {
    if (!question || question.passageId == null) return undefined;
    return {
      id: question.passageId,
      title: question.passageTitle || '',
      content: question.passageContent || '',
      skillId: question.skillId,
      skillName: question.skillName,
    };
  }, [question]);

  const passageOptions = useMemo(() => {
    if (!fallbackPassage) {
      return passages;
    }
    const exists = passages.some((passage) => passage.id === fallbackPassage.id);
    return exists ? passages : [...passages, fallbackPassage];
  }, [passages, fallbackPassage]);


  const shouldShowOptions = useMemo(() => {
    const requiresOptions = selectedQuestionTypeDetail?.requiresOptions ?? false;
    if (!requiresOptions) return false;
    if (isWritingSkill) return false;
    if (isReadingSkill && formData.questionType === 'ESSAY') return false;
    return true;
  }, [selectedQuestionTypeDetail, formData.questionType, isWritingSkill, isReadingSkill]);


  useEffect(() => {
    if (!shouldShowOptions && formData.options && formData.options.length > 0) {
      setFormData((prev) => ({ ...prev, options: [] }));
    }
  }, [shouldShowOptions, formData.options]);

  const isPassageMode = questionMode === 'passage';

  useEffect(() => {
    if (!isOpen || !isPassageMode) {
      return;
    }
    void fetchPassages();
  }, [isOpen, isPassageMode, fetchPassages]);

  useEffect(() => {
    if (!isPassageMode && formData.passageId) {
      setFormData((prev) => ({ ...prev, passageId: undefined }));
    }
  }, [isPassageMode, formData.passageId]);

  useEffect(() => {
    if (isWritingSkill && formData.questionType !== 'ESSAY') {
      setFormData((prev) => ({ ...prev, questionType: 'ESSAY' }));
    }
  }, [isWritingSkill, formData.questionType]);

  useEffect(() => {
    if (isOpen) {
      setUploadError('');
      setSelectedImageFile(null);
      if (mode === 'edit' && question) {
        console.log('📝 Initializing form data for edit mode:');
        console.log('📝 Full question object:', JSON.stringify(question, null, 2));
        console.log('📝 Question properties:', {
          questionId: question.questionId,
          skillId: question.skillId,
          skillIdType: typeof question.skillId,
          skillName: question.skillName,
          gradeId: question.gradeId,
          lessonId: question.lessonId,
          hasSkill: 'skillId' in question,
          questionKeys: Object.keys(question),
        });
        
        const skillIdValue = question.skillId !== undefined && question.skillId !== null ? question.skillId : undefined;
        console.log('📝 skillIdValue to set:', skillIdValue);
        
        setFormData({
          questionType: question.questionType || '',
          questionText: question.questionText || '',
          explanationText: question.explanationText || '',
          imgUrl: question.imgUrl || '',
          levelId: question.level?.id || 0,
          gradeId: question.gradeId ?? defaultGradeId ?? undefined,
          lessonId: question.lessonId ?? defaultLessonId ?? undefined,
          skillId: skillIdValue, // Use explicit variable to ensure correct value
          passageId: question.passageId ?? undefined,
          options: question.options?.map(opt => ({
            optionText: opt.optionText || '',
            explanationOption: opt.explanationOption || '',
            isCorrect: opt.isCorrect || false,
          })) || [],
        });
        console.log('✅ Form data set:', {
          skillId: skillIdValue,
          gradeId: question.gradeId ?? defaultGradeId ?? undefined,
          lessonId: question.lessonId ?? defaultLessonId ?? undefined,
        });
      } else {
        // Reset form for create mode with defaults if provided
        // Convert defaultQuestionType to internal name if needed
        const initialQuestionType = resolvedQuestionType ?? '';
        setFormData({
          questionType: initialQuestionType,
          questionText: '',
          explanationText: '',
          imgUrl: '',
          levelId: defaultLevelId ?? 0, // Will be converted to empty string in select if 0
          gradeId: defaultGradeId ?? undefined,
          lessonId: defaultLessonId ?? undefined,
          skillId: defaultSkillId ?? undefined,
          passageId: defaultPassageId ?? undefined,
          options: [],
        });
      }
      setQuestionMode(question?.passageId ? 'passage' : 'standalone');
    } else {
      // In create mode, set to 'passage' if defaultPassageId is provided
      setQuestionMode(defaultPassageId ? 'passage' : 'standalone');
      // Reset flag when modal opens
      setHasUserClosedPassageBuilder(false);
    }
  }, [isOpen, mode, question, defaultGradeId, defaultLessonId, defaultPassageId, resolvedQuestionType]);

  // Update formData.questionType when resolvedQuestionType changes (after questionTypeDetails loads)
  useEffect(() => {
    if (mode === 'create' && isOpen && resolvedQuestionType && (!formData.questionType || formData.questionType.trim() === '')) {
      setFormData((prev) => ({
        ...prev,
        questionType: resolvedQuestionType,
      }));
    }
  }, [mode, isOpen, resolvedQuestionType, formData.questionType]);

  // Ensure skillId is set when skills are loaded in edit mode
  useEffect(() => {
    if (mode === 'edit' && question?.skillId && formData.skillId !== question.skillId && skills.length > 0) {
      console.log('🔄 Updating skillId after skills loaded:', {
        questionSkillId: question.skillId,
        currentFormSkillId: formData.skillId,
        skillsCount: skills.length,
      });
      setFormData((prev) => ({
        ...prev,
        skillId: question.skillId ?? undefined,
      }));
    }
  }, [mode, question?.skillId, skills.length, formData.skillId]);

  const handleSelectQuestionMode = (mode: 'standalone' | 'passage') => {
    setQuestionMode(mode);
    if (mode === 'passage') {
      void fetchPassages();
    } else {
      setFormData((prev) => ({ ...prev, passageId: undefined }));
    }
  };

  const handleOpenPassageBuilder = () => {
    if (!formData.skillId) {
      showFeedback('Vui lòng chọn kỹ năng trước khi mở màn hình bài đọc', 'warning');
      return;
    }
    setIsPassageBuilderOpen(true);
  };

  const handleBulkBuilderClose = () => {
    setIsPassageBuilderOpen(false);
    setQuestionMode('standalone');
    setFormData((prev) => ({ ...prev, passageId: undefined }));
    // Mark that user has manually closed the passage builder
    setHasUserClosedPassageBuilder(true);
    // If defaultPassageId was provided, close the entire QuestionFormModal as well
    // because the modal was opened specifically for passage question creation
    if (defaultPassageId) {
      onClose();
    }
  };

  const handleBulkBuilderSuccess = (count: number) => {
    console.log('🎉 handleBulkBuilderSuccess called with count:', count);
    console.log('📋 onBulkCreateSuccess available:', !!onBulkCreateSuccess);
    
    if (onBulkCreateSuccess) {
      console.log('📞 Calling onBulkCreateSuccess...');
      onBulkCreateSuccess(count);
      console.log('✅ onBulkCreateSuccess called');
    } else {
      console.warn('⚠️ onBulkCreateSuccess is not provided');
    }
    
    handleBulkBuilderClose();
    onClose();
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

  useEffect(() => {
    if (isOpen) {
      void fetchSkills();
    }
  }, [isOpen, fetchSkills]);

  // Auto-fetch passages when defaultPassageId is provided
  useEffect(() => {
    const skillId = formData.skillId ?? defaultSkillId;
    if (isOpen && mode === 'create' && defaultPassageId && skillId) {
      void fetchPassages();
    }
  }, [isOpen, mode, defaultPassageId, formData.skillId, defaultSkillId, fetchPassages]);

  // Auto-open PassageQuestionBuilderModal when defaultPassageId is provided in create mode
  useEffect(() => {
    const skillId = formData.skillId ?? defaultSkillId;
    if (
      isOpen &&
      mode === 'create' &&
      defaultPassageId &&
      skillId &&
      !isPassageBuilderOpen &&
      !hasUserClosedPassageBuilder
    ) {
      // Wait for passages to load if they're still loading
      if (isPassagesLoading) {
        return;
      }
      
      // Wait a bit for the modal to fully render
      const timer = setTimeout(() => {
        setIsPassageBuilderOpen(true);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen, mode, defaultPassageId, formData.skillId, defaultSkillId, isPassageBuilderOpen, isPassagesLoading, hasUserClosedPassageBuilder]);

  const handleChange = (field: keyof QuestionForm, value: any) => {
    setFormData((prev) => {
      if (field === 'gradeId') {
        return { ...prev, gradeId: value, lessonId: undefined };
      }
      if (field === 'skillId') {
        const nextSkillId = value ? Number(value) : undefined;
        const matchedSkill = skills.find((skill) => skill.id === nextSkillId);
        const normalized = (matchedSkill?.displayName ?? matchedSkill?.name ?? '').toLowerCase();
        const isWriting = normalized.includes('viết') || normalized.includes('writing');

        return {
          ...prev,
          skillId: nextSkillId,
          questionType: isWriting ? 'ESSAY' : prev.questionType,
          options: isWriting ? [] : prev.options,
          passageId: undefined,
        };
      }
      if (field === 'questionType') {
        const nextType = value as string;
        return {
          ...prev,
          questionType: nextType,
          options: nextType === 'ESSAY' ? [] : prev.options,
        };
      }
      return { ...prev, [field]: value };
    });
  };

  const selectedGradeLabel = useMemo(() => {
    if (!resolvedGradeId) {
      return '';
    }
    const matchedGrade = grades.find((grade) => Number(grade.id ?? grade.gradeId) === Number(resolvedGradeId));
    return matchedGrade?.name ?? matchedGrade?.gradeName ?? `Khối ${resolvedGradeId}`;
  }, [grades, resolvedGradeId]);

  const handleOptionChange = (index: number, field: 'optionText' | 'explanationOption' | 'isCorrect', value: any) => {
    setFormData(prev => {
      const newOptions = [...(prev.options || [])];
      if (!newOptions[index]) {
        newOptions[index] = { optionText: '', explanationOption: '', isCorrect: false };
      }
      (newOptions[index] as any)[field] = value;
      return { ...prev, options: newOptions };
    });
  };

  const handleAddOption = () => {
    setFormData(prev => ({
      ...prev,
      options: [...(prev.options || []), { optionText: '', explanationOption: '', isCorrect: false }],
    }));
  };

  const handleRemoveOption = (index: number) => {
    setFormData(prev => {
      const newOptions = [...(prev.options || [])];
      newOptions.splice(index, 1);
      return { ...prev, options: newOptions };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.skillId) {
      showFeedback('Vui lòng chọn kỹ năng cho câu hỏi', 'warning');
      return;
    }
    if (!formData.questionText.trim()) {
      showFeedback('Vui lòng nhập nội dung câu hỏi', 'warning');
      return;
    }
    if (!formData.questionType) {
      showFeedback('Vui lòng chọn loại câu hỏi', 'warning');
      return;
    }
    if (!formData.levelId || formData.levelId === 0) {
      showFeedback('Vui lòng chọn mức độ', 'warning');
      return;
    }
    const selectedType = questionTypeDetails.find(t => t.name === formData.questionType);
    const needsOptions = shouldShowOptions;
    
    if (needsOptions && (!formData.options || formData.options.length < 2)) {
      showFeedback(
        `${selectedType?.displayName || 'Loại câu hỏi này'} cần ít nhất 2 lựa chọn`,
        'warning',
      );
      return;
    }
    if (needsOptions && !formData.options?.some(opt => opt.isCorrect)) {
      showFeedback(
        `${selectedType?.displayName || 'Loại câu hỏi này'} cần ít nhất 1 đáp án đúng`,
        'warning',
      );
      return;
    }


    let finalImgUrl = formData.imgUrl;
    if (selectedImageFile) {
      try {
        const uploadedUrl = await upload(selectedImageFile, 'questions');
        if (!uploadedUrl) {
          // Cloudinary is not configured or upload failed
          const message = 'Cloudinary chưa được cấu hình hoặc tải ảnh lên thất bại.\n\n' +
            'Bạn có muốn tiếp tục tạo câu hỏi mà không có ảnh không?\n\n' +
            'Để sử dụng tính năng upload ảnh, vui lòng:\n' +
            '1. Tạo file .env trong thư mục EduGen_FE\n' +
            '2. Thêm các dòng sau:\n' +
            '   VITE_CLOUDINARY_URL=https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/image/upload\n' +
            '   VITE_CLOUDINARY_PRESET=YOUR_UPLOAD_PRESET\n' +
            '3. Restart dev server';
          
          if (!window.confirm(message)) {
            return;
          }
          // Continue without image
          finalImgUrl = '';
          setUploadError('');
        } else {
          finalImgUrl = uploadedUrl;
          setUploadError('');
        }
      } catch (uploadError) {
        console.error('Upload error:', uploadError);
        const errorMessage = uploadError instanceof Error ? uploadError.message : 'Tải ảnh lên thất bại';
        setUploadError(errorMessage);
        
        const message = `Tải ảnh lên thất bại: ${errorMessage}\n\n` +
          'Bạn có muốn tiếp tục tạo câu hỏi mà không có ảnh không?';
        
        if (!window.confirm(message)) {
          return;
        }
        // Continue without image
        finalImgUrl = '';
        setUploadError('');
      }
    }

    await onSubmit({ ...formData, imgUrl: finalImgUrl });
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
          <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose} />

          <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
            <form onSubmit={handleSubmit}>
            {/* Header */}
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                {mode === 'create' ? 'Thêm câu hỏi mới' : 'Chỉnh sửa câu hỏi'}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Body */}
            <div className="px-6 py-4 max-h-[70vh] overflow-y-auto">
              <div className="space-y-4">
                {/* Skill */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Kỹ năng <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.skillId !== undefined && formData.skillId !== null ? String(formData.skillId) : ''}
                    onChange={(event) => {
                      const nextValue = event.target.value ? Number(event.target.value) : undefined;
                      handleChange('skillId', nextValue);
                    }}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                    required
                    disabled={mode === 'edit'} // Disable skillId khi edit
                  >
                    <option value="">{isSkillsLoading ? 'Đang tải...' : 'Chọn kỹ năng'}</option>
                    {skills.map((skill) => (
                      <option key={skill.id} value={String(skill.id)}>
                        {skill.displayName ?? skill.name}
                      </option>
                    ))}
                  </select>
                  {mode === 'edit' && (
                    <p className="mt-1 text-xs text-gray-500">
                      {formData.skillId 
                        ? `Kỹ năng hiện tại: ${skills.find(s => s.id === formData.skillId)?.displayName ?? skills.find(s => s.id === formData.skillId)?.name ?? question?.skillName ?? 'N/A'} (không thể thay đổi)`
                        : 'Kỹ năng không thể thay đổi khi chỉnh sửa câu hỏi.'}
                    </p>
                  )}
                  {isWritingSkill && mode !== 'edit' && (
                    <p className="mt-1 text-xs text-emerald-600">
                      Kỹ năng viết yêu cầu dạng câu hỏi <strong>Tự luận</strong> và sử dụng trình soạn thảo văn bản.
                    </p>
                  )}
                </div>

                {!isPassageMode && (
                  <>
                    {/* Question Type */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Loại câu hỏi <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.questionType}
                        onChange={(e) => {
                          handleChange('questionType', e.target.value);
                        }}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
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

                    {/* Level */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mức độ <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.levelId && formData.levelId > 0 ? formData.levelId : ''}
                        onChange={(e) => {
                          const levelId = e.target.value ? parseInt(e.target.value) : 0;
                          handleChange('levelId', levelId);
                        }}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                      {questionLevels.length === 0 && (
                        <p className="mt-1 text-xs text-gray-500">Không có mức độ nào</p>
                      )}
                    </div>
                  </>
                )}

                {/* Grade */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Khối lớp
                  </label>
                  {defaultGradeId ? (
                    <div className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
                      {selectedGradeLabel}
                    </div>
                  ) : (
                    <select
                      value={formData.gradeId || ''}
                      onChange={(e) => {
                        const gradeId = e.target.value ? parseInt(e.target.value) : undefined;
                        handleChange('gradeId', gradeId);
                      }}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      disabled={isMetadataLoading}
                    >
                      <option value="">Chọn khối lớp (tùy chọn)</option>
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
                  {!isMetadataLoading && (!grades || grades.length === 0) && !defaultGradeId && (
                    <p className="mt-1 text-xs text-orange-500">
                      Không tìm thấy khối lớp nào. Vui lòng kiểm tra dữ liệu chương trình học.
                    </p>
                  )}
                </div>

                {/* Lesson */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bài học
                  </label>
                  {defaultLessonId ? (
                    <div className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
                      {selectedLessonLabel || 'Không xác định'}
                    </div>
                  ) : (
                    <select
                      value={formData.lessonId || ''}
                      onChange={(e) => {
                        const lessonId = e.target.value ? parseInt(e.target.value, 10) : undefined;
                        handleChange('lessonId', lessonId);
                      }}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      disabled={isMetadataLoading || !formData.gradeId || availableLessons.length === 0}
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
                  )}
                </div>

                {/* Question creation mode selector - Disabled in edit mode */}
                {mode === 'create' && (
                  <div className="space-y-4 rounded-2xl border border-blue-100 bg-blue-50/50 p-5">
                    <div>
                      <p className="text-sm font-semibold text-blue-900">Chọn hình thức tạo câu hỏi</p>
                      <p className="text-xs text-blue-700">
                        Luôn có 2 phần: câu hỏi riêng biệt (không gắn bài đọc) và câu hỏi liên kết với bài đọc đã có.
                      </p>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => handleSelectQuestionMode('standalone')}
                        className={`rounded-xl border p-4 text-left transition ${
                          questionMode === 'standalone'
                            ? 'border-blue-500 bg-white shadow-sm'
                            : 'border-transparent bg-white/70 hover:border-blue-200'
                        }`}
                      >
                        <p className="text-sm font-semibold text-gray-900">Thêm câu hỏi riêng biệt</p>
                        <p className="mt-1 text-xs text-gray-600">
                          Áp dụng cho câu hỏi độc lập, không gắn với bài đọc nào.
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectQuestionMode('passage')}
                        className={`rounded-xl border p-4 text-left transition ${
                          questionMode === 'passage'
                            ? 'border-blue-500 bg-white shadow-sm'
                            : 'border-transparent bg-white/70 hover:border-blue-200'
                        }`}
                      >
                        <p className="text-sm font-semibold text-gray-900">Thêm câu hỏi cho bài đọc</p>
                        <p className="mt-1 text-xs text-gray-600">
                          Chọn một đoạn văn đã có sẵn để liên kết nhiều câu hỏi liên quan.
                        </p>
                      </button>
                    </div>
                  </div>
                )}
                
                {mode === 'edit' && (
                  <div className="space-y-4 rounded-2xl border border-gray-200 bg-gray-50 p-5">
                    <div>
                      <p className="text-sm font-semibold text-gray-700">Hình thức câu hỏi</p>
                      <p className="text-xs text-gray-600 mt-1">
                        {questionMode === 'passage' 
                          ? 'Câu hỏi này liên kết với bài đọc (không thể thay đổi khi chỉnh sửa)'
                          : 'Câu hỏi riêng biệt (không gắn bài đọc) - không thể thay đổi khi chỉnh sửa'}
                      </p>
                    </div>
                  </div>
                )}

                  {isPassageMode && (
                    <div className="space-y-3 rounded-2xl border border-white/80 bg-white p-5 shadow-inner">
                      <p className="text-sm text-gray-700">
                        Mở màn hình chuyên dụng để chọn bài đọc và tạo nhiều câu hỏi cùng lúc.
                      </p>
                      <Button
                        type="button"
                        onClick={handleOpenPassageBuilder}
                        className="flex items-center justify-center gap-2"
                      >
                        Mở màn hình tạo câu hỏi cho bài đọc
                      </Button>
                      <p className="text-[11px] text-gray-500">
                        Kỹ năng, khối lớp và bài học đang chọn sẽ được dùng làm giá trị mặc định ở màn hình mới.
                      </p>
                    </div>
                  )}
                </div>

                {!isPassageMode && (
                  <>
                    {/* Question Text */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nội dung câu hỏi <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        value={formData.questionText}
                        onChange={(e) => handleChange('questionText', e.target.value)}
                        placeholder="Nhập nội dung câu hỏi..."
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[120px]"
                        required
                      />
                    </div>

                    {/* Explanation Text */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Giải thích
                      </label>
                      <textarea
                        value={formData.explanationText}
                        onChange={(e) => handleChange('explanationText', e.target.value)}
                        placeholder="Nhập giải thích cho câu hỏi..."
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[80px]"
                      />
                    </div>

                    {/* Image Upload */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Hình ảnh (tùy chọn)
                      </label>
                      <ImageUpload
                        value={selectedImageFile || formData.imgUrl}
                        onChange={(file) => setSelectedImageFile(file)}
                        onError={(error) => setUploadError(error)}
                      />
                      {uploadError && (
                        <p className="mt-1 text-sm text-red-600">{uploadError}</p>
                      )}
                    </div>

                    {/* Options - Only for question types that require options */}
                    {shouldShowOptions && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Các lựa chọn <span className="text-red-500">*</span>
                          </label>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleAddOption}
                            className="flex items-center gap-1"
                          >
                            <Plus className="h-4 w-4" />
                            Thêm lựa chọn
                          </Button>
                        </div>

                        <div className="space-y-3">
                          {formData.options?.map((option, index) => (
                            <div key={index} className="border border-gray-200 rounded-lg p-4">
                              <div className="flex items-start justify-between mb-3">
                                <span className="text-sm font-medium text-gray-700">
                                  Lựa chọn {index + 1}
                                </span>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemoveOption(index)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>

                              <div className="space-y-3">
                                <div>
                                  <label className="block text-xs text-gray-600 mb-1">
                                    Nội dung lựa chọn <span className="text-red-500">*</span>
                                  </label>
                                  <Input
                                    value={option.optionText}
                                    onChange={(e) => handleOptionChange(index, 'optionText', e.target.value)}
                                    placeholder="Nhập nội dung lựa chọn..."
                                    required
                                  />
                                </div>

                                <div>
                                  <label className="block text-xs text-gray-600 mb-1">
                                    Giải thích
                                  </label>
                                  <textarea
                                    value={option.explanationOption}
                                    onChange={(e) => handleOptionChange(index, 'explanationOption', e.target.value)}
                                    placeholder="Giải thích cho lựa chọn này..."
                                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[60px]"
                                  />
                                </div>

                                <div className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    id={`isCorrect-${index}`}
                                    checked={option.isCorrect}
                                    onChange={(e) => handleOptionChange(index, 'isCorrect', e.target.checked)}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                  />
                                  <label htmlFor={`isCorrect-${index}`} className="text-sm text-gray-700">
                                    Đáp án đúng
                                  </label>
                                </div>
                              </div>
                            </div>
                          ))}

                          {(!formData.options || formData.options.length === 0) && (
                            <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
                              <p className="text-sm">Chưa có lựa chọn nào</p>
                              <Button
                                type="button"
                                variant="outline"
                                onClick={handleAddOption}
                                className="mt-2"
                              >
                                Thêm lựa chọn đầu tiên
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

            {/* Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              {/* Left side - Approval buttons for PENDING_APPROVAL questions */}
              {mode === 'edit' && question && question.status === 'PENDING_APPROVAL' && (
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      if (onReject && question.questionId) {
                        setConfirmDialog({
                          open: true,
                          title: 'Xác nhận từ chối',
                          message: 'Bạn có chắc chắn muốn từ chối câu hỏi này?',
                          onConfirm: async () => {
                            await onReject(question.questionId);
                            setConfirmDialog((prev) => ({ ...prev, open: false }));
                            onClose();
                          },
                        });
                      }
                    }}
                    disabled={submitting}
                    className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                  >
                    <XCircle className="h-4 w-4" />
                    Từ chối
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      if (onApprove && question.questionId) {
                        setConfirmDialog({
                          open: true,
                          title: 'Xác nhận duyệt',
                          message: 'Bạn có chắc chắn muốn duyệt câu hỏi này?',
                          onConfirm: async () => {
                            await onApprove(question.questionId);
                            setConfirmDialog((prev) => ({ ...prev, open: false }));
                            onClose();
                          },
                        });
                      }
                    }}
                    disabled={submitting}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Duyệt
                  </Button>
                </div>
              )}
              
              {/* Right side - Cancel and Submit buttons */}
              <div className="flex items-center gap-3 ml-auto">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={submitting}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={submitting || isUploading}
                  className="flex items-center gap-2"
                >
                  <Save className="h-4 w-4" />
                  {isUploading ? 'Đang tải ảnh...' : submitting ? 'Đang lưu...' : mode === 'create' ? 'Tạo câu hỏi' : 'Cập nhật'}
                </Button>
              </div>
            </div>
            </form>
          </div>
        </div>
      </div>
      <PassageQuestionBuilderModal
        isOpen={isPassageBuilderOpen}
        onClose={handleBulkBuilderClose}
        skills={skills}
        grades={grades}
        lessons={lessons}
        passages={passageOptions}
        isSkillsLoading={isSkillsLoading}
        isMetadataLoading={isMetadataLoading}
        isPassagesLoading={isPassagesLoading}
        fetchPassages={fetchPassages}
        questionLevels={questionLevels}
        questionTypeDetails={questionTypeDetails}
        defaultGradeId={defaultGradeId}
        defaultLessonId={defaultLessonId}
        initialValues={{
          skillId: formData.skillId ?? undefined,
          gradeId: formData.gradeId ?? (defaultGradeId ?? undefined),
          lessonId: formData.lessonId ?? (defaultLessonId ?? undefined),
          passageId: formData.passageId ?? (defaultPassageId ?? undefined),
          levelId: formData.levelId && formData.levelId > 0 ? formData.levelId : (defaultLevelId ?? undefined),
          questionType: formData.questionType || resolvedQuestionType,
        }}
        onBulkCreateSuccess={(count) => {
          console.log('📊 PassageQuestionBuilderModal initialValues passed:', {
            skillId: formData.skillId ?? undefined,
            gradeId: formData.gradeId ?? (defaultGradeId ?? undefined),
            lessonId: formData.lessonId ?? (defaultLessonId ?? undefined),
            passageId: formData.passageId ?? (defaultPassageId ?? undefined),
            levelId: formData.levelId && formData.levelId > 0 ? formData.levelId : (defaultLevelId ?? undefined),
            questionType: formData.questionType || resolvedQuestionType,
            formDataQuestionType: formData.questionType,
            resolvedQuestionType: resolvedQuestionType,
          });
          handleBulkBuilderSuccess(count);
        }}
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

