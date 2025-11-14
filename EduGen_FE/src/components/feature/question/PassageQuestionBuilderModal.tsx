import { useEffect, useMemo, useState } from 'react';
import { X, Plus, Trash2, Save, ArrowLeft, RefreshCcw, Sparkles } from 'lucide-react';
import { Snackbar, Alert } from '@mui/material';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import type {
  Grade,
  Lesson,
  QuestionForm,
  QuestionTypeDetail,
  LevelResponse,
  Passage,
} from '../../../types';
import type { SkillResponse } from '../../../hooks/useSkills';
import { questionService } from '../../../services/questionService';
import { geminiService } from '../../../services/geminiService';

interface PassageQuestionBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  skills: SkillResponse[];
  grades: Grade[];
  lessons: Lesson[];
  passages: Passage[];
  isSkillsLoading: boolean;
  isMetadataLoading: boolean;
  isPassagesLoading: boolean;
  fetchPassages: (skillId?: number) => Promise<void>;
  questionLevels: LevelResponse[];
  questionTypeDetails: QuestionTypeDetail[];
  defaultGradeId?: number | null;
  defaultLessonId?: number | null;
  initialValues?: {
    skillId?: number;
    gradeId?: number;
    lessonId?: number;
  };
  onBulkCreateSuccess?: (count: number) => void;
}

interface QuestionDraft extends QuestionForm {
  localId: string;
}

const createEmptyDraft = (): QuestionDraft => ({
  localId: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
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

export const PassageQuestionBuilderModal: React.FC<PassageQuestionBuilderModalProps> = ({
  isOpen,
  onClose,
  skills,
  grades,
  lessons,
  passages,
  isSkillsLoading,
  isMetadataLoading,
  isPassagesLoading,
  fetchPassages,
  questionLevels,
  questionTypeDetails,
  defaultGradeId,
  defaultLessonId,
  initialValues,
  onBulkCreateSuccess,
}) => {
  const [config, setConfig] = useState<{
    skillId?: number;
    gradeId?: number;
    lessonId?: number;
    passageId?: number;
  }>({
    skillId: initialValues?.skillId,
    gradeId: initialValues?.gradeId ?? (defaultGradeId ?? undefined),
    lessonId: initialValues?.lessonId ?? (defaultLessonId ?? undefined),
    passageId: undefined,
  });
  const [drafts, setDrafts] = useState<QuestionDraft[]>([createEmptyDraft()]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [generateConfig, setGenerateConfig] = useState<{
    levelId?: number;
    questionType?: string;
    count: number;
  }>({
    levelId: undefined,
    questionType: undefined,
    count: 1,
  });
  const [feedback, setFeedback] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'error',
  });

  useEffect(() => {
    if (isOpen) {
      console.log('🔄 Modal opened, resetting config and drafts');
      setConfig({
        skillId: initialValues?.skillId,
        gradeId: initialValues?.gradeId ?? (defaultGradeId ?? undefined),
        lessonId: initialValues?.lessonId ?? (defaultLessonId ?? undefined),
        passageId: undefined,
      });
      const newDraft = createEmptyDraft();
      console.log('📝 Created new empty draft:', newDraft.localId);
      setDrafts([newDraft]);
    }
  }, [initialValues?.skillId, initialValues?.gradeId, initialValues?.lessonId, defaultGradeId, defaultLessonId, isOpen]);

  // Fetch passages when modal opens or when grade/lesson changes
  useEffect(() => {
    if (isOpen) {
      void fetchPassages();
    }
  }, [isOpen, fetchPassages]);

  const selectedSkill = useMemo(
    () => skills.find((skill) => skill.id === config.skillId),
    [skills, config.skillId],
  );

  const skillNameNormalized = useMemo(() => {
    if (!selectedSkill?.name) return '';
    return selectedSkill.name.toLowerCase();
  }, [selectedSkill]);

  const isWritingSkill = useMemo(
    () => skillNameNormalized.includes('viết') || skillNameNormalized.includes('writing'),
    [skillNameNormalized],
  );

  const availableLessons = useMemo(() => {
    if (!config.gradeId) return [];
    return lessons.filter((lesson) => Number(lesson.gradeId) === Number(config.gradeId));
  }, [lessons, config.gradeId]);

  // Filter passages by gradeId and lessonId
  const filteredPassages = useMemo(() => {
    return passages.filter((passage) => {
      // If gradeId is selected, filter by gradeId
      if (config.gradeId && passage.gradeId) {
        if (Number(passage.gradeId) !== Number(config.gradeId)) {
          return false;
        }
      }
      // If lessonId is selected, filter by lessonId
      if (config.lessonId && passage.lessonId) {
        if (Number(passage.lessonId) !== Number(config.lessonId)) {
          return false;
        }
      }
      return true;
    });
  }, [passages, config.gradeId, config.lessonId]);

  const selectedPassage = useMemo(
    () => (config.passageId ? filteredPassages.find((passage) => passage.id === config.passageId) : undefined),
    [filteredPassages, config.passageId],
  );

  const gradeLabel = useMemo(() => {
    if (!config.gradeId) return 'Chưa chọn';
    const matched = grades.find(
      (grade) => Number(grade.id ?? grade.gradeId) === Number(config.gradeId),
    );
    return matched?.name ?? matched?.gradeName ?? `Khối ${config.gradeId}`;
  }, [grades, config.gradeId]);

  const lessonLabel = useMemo(() => {
    if (!config.lessonId) return 'Chưa chọn';
    const matched = lessons.find(
      (lesson) => Number(lesson.id ?? lesson.lessonId) === Number(config.lessonId),
    );
    return matched?.lessonName ?? `Bài học ${config.lessonId}`;
  }, [lessons, config.lessonId]);

  useEffect(() => {
    if (!isWritingSkill) return;
    setDrafts((prev) =>
      prev.map((draft) => ({
        ...draft,
        questionType: 'ESSAY',
        options: [],
      })),
    );
  }, [isWritingSkill]);

  const handleConfigChange = (field: keyof typeof config, value?: number) => {
    setConfig((prev) => {
      const newConfig = {
        ...prev,
        [field]: value,
        ...(field === 'gradeId' ? { lessonId: undefined, passageId: undefined } : {}),
        ...(field === 'lessonId' ? { passageId: undefined } : {}),
      };
      return newConfig;
    });
  };

  const updateDraft = (
    draftId: string,
    field: keyof QuestionForm,
    value: any,
  ) => {
    setDrafts((prev) =>
      prev.map((draft) => {
        if (draft.localId !== draftId) return draft;
        if (field === 'questionType') {
          return {
            ...draft,
            questionType: value,
            options: value === 'ESSAY' ? [] : draft.options,
          };
        }
        return {
          ...draft,
          [field]: value,
        };
      }),
    );
  };

  const updateDraftOption = (
    draftId: string,
    optionIndex: number,
    field: 'optionText' | 'explanationOption' | 'isCorrect',
    value: any,
  ) => {
    setDrafts((prev) =>
      prev.map((draft) => {
        if (draft.localId !== draftId) return draft;
        const nextOptions = [...(draft.options ?? [])];
        if (!nextOptions[optionIndex]) {
          nextOptions[optionIndex] = { optionText: '', explanationOption: '', isCorrect: false };
        }
        (nextOptions[optionIndex] as any)[field] = value;
        return { ...draft, options: nextOptions };
      }),
    );
  };

  const addDraftOption = (draftId: string) => {
    setDrafts((prev) =>
      prev.map((draft) =>
        draft.localId === draftId
          ? {
              ...draft,
              options: [
                ...(draft.options ?? []),
                { optionText: '', explanationOption: '', isCorrect: false },
              ],
            }
          : draft,
      ),
    );
  };

  const removeDraftOption = (draftId: string, optionIndex: number) => {
    setDrafts((prev) =>
      prev.map((draft) => {
        if (draft.localId !== draftId) return draft;
        const nextOptions = [...(draft.options ?? [])];
        nextOptions.splice(optionIndex, 1);
        return { ...draft, options: nextOptions };
      }),
    );
  };

  const addDraft = () => {
    setDrafts((prev) => [...prev, createEmptyDraft()]);
  };

  const removeDraft = (draftId: string) => {
    setDrafts((prev) => (prev.length === 1 ? prev : prev.filter((draft) => draft.localId !== draftId)));
  };

  const getQuestionTypeDetail = (value: string) =>
    questionTypeDetails.find((type) => type.name === value);

  const shouldShowOptions = (draft: QuestionDraft) => {
    const detail = getQuestionTypeDetail(draft.questionType);
    if (!detail?.requiresOptions) return false;
    if (isWritingSkill) return false;
    return true;
  };

  const validateDraft = (draft: QuestionDraft) => {
    // Check if there's actual content
    const questionTextPlain = draft.questionText ? draft.questionText.trim() : '';
    if (!questionTextPlain) {
      return 'Vui lòng nhập nội dung câu hỏi';
    }
    if (!draft.questionType) {
      return 'Vui lòng chọn loại câu hỏi';
    }
    if (!draft.levelId || draft.levelId === 0) {
      return 'Vui lòng chọn mức độ';
    }
    if (shouldShowOptions(draft)) {
      if (!draft.options || draft.options.length < 2) {
        return 'Các câu hỏi trắc nghiệm cần ít nhất 2 lựa chọn';
      }
      const hasCorrect = draft.options.some((option) => option.isCorrect);
      if (!hasCorrect) {
        return 'Cần chọn ít nhất một đáp án đúng';
      }
    }
    return null;
  };

  const handleSaveAll = async () => {
    console.log('🚀 handleSaveAll called');
    console.log('Config:', config);
    console.log('Drafts:', drafts);
    
    if (!config.skillId) {
      console.warn('⚠️ No skillId selected');
      showFeedback('Vui lòng chọn kỹ năng cho bộ câu hỏi này', 'warning');
      return;
    }
    if (!config.passageId) {
      console.warn('⚠️ No passageId selected');
      showFeedback('Vui lòng chọn đoạn văn trước khi lưu', 'warning');
      return;
    }
    if (drafts.length === 0) {
      console.warn('⚠️ No drafts');
      showFeedback('Vui lòng thêm ít nhất một câu hỏi', 'warning');
      return;
    }

    // Filter out empty/invalid drafts before validation
    const validDrafts = drafts.filter((draft) => {
      const questionTextPlain = draft.questionText ? draft.questionText.trim() : '';
      return (
        questionTextPlain.length > 0 &&
        (draft.questionType || isWritingSkill) &&
        draft.levelId > 0
      );
    });

    console.log(`📊 Total drafts: ${drafts.length}, Valid drafts: ${validDrafts.length}`);

    if (validDrafts.length === 0) {
      console.warn('⚠️ No valid drafts to submit');
      showFeedback('Vui lòng nhập ít nhất một câu hỏi hợp lệ', 'warning');
      return;
    }

    // Validate all valid drafts
    for (const draft of validDrafts) {
      const errorMessage = validateDraft(draft);
      if (errorMessage) {
        console.warn('⚠️ Validation error:', errorMessage);
        showFeedback(errorMessage, 'warning');
        return;
      }
    }

    console.log('✅ Validation passed, starting submission...');
    validDrafts.forEach((draft, index) => {
      console.log(`📝 Valid Draft ${index + 1}:`, {
        localId: draft.localId,
        questionType: draft.questionType,
        questionText: draft.questionText?.substring(0, 50) + '...',
        levelId: draft.levelId,
        optionsCount: draft.options?.length || 0,
      });
    });
    
    setIsSubmitting(true);
    let successCount = 0;

    try {
      for (let i = 0; i < validDrafts.length; i++) {
        const draft = validDrafts[i];
        console.log(`\n🔄 Processing draft ${i + 1}/${validDrafts.length} (ID: ${draft.localId})`);
        // Validate required fields before creating payload
        if (!config.skillId) {
          throw new Error('Vui lòng chọn kỹ năng cho câu hỏi');
        }
        if (!draft.questionType && !isWritingSkill) {
          throw new Error('Vui lòng chọn loại câu hỏi');
        }
        if (!draft.levelId || draft.levelId === 0) {
          throw new Error('Vui lòng chọn mức độ cho câu hỏi');
        }
        // Validate questionText - check if there's actual content
        const questionTextPlain = draft.questionText ? draft.questionText.trim() : '';
        if (!questionTextPlain) {
          throw new Error('Vui lòng nhập nội dung câu hỏi');
        }

        const payload = {
          questionType: (isWritingSkill ? 'ESSAY' : draft.questionType).toUpperCase(),
          questionText: draft.questionText.trim(),
          explanationText: (draft.explanationText || '').trim(),
          imgUrl: (draft.imgUrl || '').trim(),
          levelId: draft.levelId,
          gradeId: config.gradeId || undefined,
          lessonId: config.lessonId || undefined,
          skillId: config.skillId, // Required by backend
          passageId: config.passageId || undefined,
          creationOptionRequests: shouldShowOptions(draft)
            ? (draft.options || [])
                .filter((opt) => opt.optionText && opt.optionText.trim())
                .map((option) => ({
                  optionText: option.optionText.trim(),
                  explanationOption: (option.explanationOption || '').trim(),
                  isCorrect: option.isCorrect || false,
                }))
            : [],
        };

        // Log payload for debugging
        console.log(`📦 Creating question ${i + 1}/${validDrafts.length} with payload:`, JSON.stringify(payload, null, 2));

        try {
          console.log('🔄 Attempting to create question...');
          const response = await questionService.createQuestion(payload);
          console.log('✅ Question creation response:', response);
          
          // Check response.data.success if response.data exists
          if (response.data && !response.data.success) {
            const errorMessage = response.data.message || 'Không thể tạo câu hỏi';
            console.error('❌ API returned error in response.data:', errorMessage);
            throw new Error(errorMessage);
          }
          
          successCount += 1;
          console.log(`✅ Successfully created question ${successCount}/${validDrafts.length}`);
        } catch (createError: any) {
          console.error('❌ Error creating question:', createError);
          console.error('Error type:', typeof createError);
          console.error('Error instanceof Error:', createError instanceof Error);
          console.error('Error details:', {
            message: createError?.message,
            response: createError?.response,
            responseData: createError?.response?.data,
            status: createError?.response?.status,
            statusText: createError?.response?.statusText,
            stack: createError?.stack,
          });
          
          // Re-throw with more context
          const errorMessage = createError?.message || 
                              createError?.response?.data?.message || 
                              createError?.response?.data?.error ||
                              'Không thể tạo câu hỏi';
          throw new Error(errorMessage);
        }
      }

      showFeedback(`Đã tạo thành công ${successCount} câu hỏi cho bài đọc này`, 'success');
      onBulkCreateSuccess?.(successCount);
      onClose();
    } catch (error) {
      console.error('❌ Bulk create error caught:', error);
      console.error('Error type:', typeof error);
      console.error('Error instanceof Error:', error instanceof Error);
      console.error('Error name:', (error as any)?.name);
      console.error('Error constructor:', (error as any)?.constructor?.name);
      
      let message = 'Không thể tạo câu hỏi';
      
      if (error instanceof Error) {
        message = error.message;
        console.error('✅ Error is instance of Error');
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
      } else if (typeof error === 'object' && error !== null) {
        // Handle API error response
        const apiError = error as any;
        console.error('✅ Error is object');
        console.error('API Error object:', apiError);
        console.error('API Error response:', apiError.response);
        console.error('API Error response data:', apiError.response?.data);
        console.error('API Error response status:', apiError.response?.status);
        
        if (apiError.response?.data?.message) {
          message = apiError.response.data.message;
        } else if (apiError.response?.data?.error) {
          message = apiError.response.data.error;
        } else if (apiError.message) {
          message = apiError.message;
        } else if (apiError.response?.statusText) {
          message = `Lỗi ${apiError.response.status}: ${apiError.response.statusText}`;
        }
      } else {
        console.error('⚠️ Error is not Error instance or object:', error);
        message = String(error) || 'Không thể tạo câu hỏi';
      }
      
      console.error('📢 Final error message to display:', message);
      showFeedback(message, 'error');
    } finally {
      console.log('🏁 handleSaveAll finished, setting isSubmitting to false');
      setIsSubmitting(false);
    }
  };

  const handleGenerateQuestions = async () => {
    if (!config.skillId) {
      showFeedback('Vui lòng chọn kỹ năng trước khi generate', 'warning');
      return;
    }
    if (!config.passageId) {
      showFeedback('Vui lòng chọn đoạn văn trước khi generate', 'warning');
      return;
    }
    if (!generateConfig.levelId) {
      showFeedback('Vui lòng chọn mức độ cho câu hỏi', 'warning');
      return;
    }
    if (!generateConfig.questionType) {
      showFeedback('Vui lòng chọn loại câu hỏi', 'warning');
      return;
    }
    if (generateConfig.count < 1 || generateConfig.count > 10) {
      showFeedback('Số lượng câu hỏi phải từ 1 đến 10', 'warning');
      return;
    }

    setIsGenerating(true);
    try {
      const request = {
        skillId: config.skillId,
        levelId: generateConfig.levelId,
        questionType: generateConfig.questionType as 'MULTIPLE_CHOICE' | 'ESSAY',
        count: generateConfig.count,
        gradeId: config.gradeId,
        lessonId: config.lessonId,
        passageId: config.passageId,
        customPrompt: aiPrompt.trim() || undefined,
      };

      console.log('🤖 Generating questions with request:', request);
      const response = await geminiService.generateQuestions(request);
      console.log('✅ Generate response:', response);

      showFeedback(
        `Đã tạo thành công ${generateConfig.count} câu hỏi bằng AI. Vui lòng refresh để xem câu hỏi mới.`,
        'success',
      );
      onBulkCreateSuccess?.(generateConfig.count);
      // Refresh passages để cập nhật danh sách
      await fetchPassages();
    } catch (error) {
      console.error('❌ Error generating questions:', error);
      const message =
        error instanceof Error ? error.message : 'Không thể tạo câu hỏi bằng AI';
      showFeedback(message, 'error');
    } finally {
      setIsGenerating(false);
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

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[70] bg-gray-900/70 backdrop-blur-sm overflow-y-auto">
      <div className="mx-auto my-8 w-full max-w-6xl rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={onClose} className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Quay lại
            </Button>
            <div>
              <p className="text-lg font-semibold text-gray-900">Tạo nhiều câu hỏi cho bài đọc</p>
              <p className="text-sm text-gray-500">
                Quản lý tập trung kỹ năng, bài học và thêm nhiều câu hỏi cùng lúc.
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="px-6 py-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Config */}
          <div className="rounded-2xl border border-gray-100 bg-gray-50/70 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">Thiết lập chung</p>
                <p className="text-xs text-gray-600">
                  Áp dụng cho tất cả các câu hỏi trong phiên tạo này.
                </p>
              </div>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
                {drafts.length} câu hỏi
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kỹ năng <span className="text-red-500">*</span>
                </label>
                <select
                  value={config.skillId ?? ''}
                  onChange={(event) =>
                    handleConfigChange('skillId', event.target.value ? Number(event.target.value) : undefined)
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">{isSkillsLoading ? 'Đang tải...' : 'Chọn kỹ năng'}</option>
                  {skills.map((skill) => (
                    <option key={skill.id} value={skill.id}>
                      {skill.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Khối lớp</label>
                <select
                  value={config.gradeId ?? ''}
                  onChange={(event) =>
                    handleConfigChange('gradeId', event.target.value ? Number(event.target.value) : undefined)
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                  disabled={isMetadataLoading}
                >
                  <option value="">Chọn khối lớp (tùy chọn)</option>
                  {grades.map((grade) => (
                    <option key={grade.id ?? grade.gradeId} value={grade.id ?? grade.gradeId}>
                      {grade.name ?? grade.gradeName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bài học</label>
                <select
                  value={config.lessonId ?? ''}
                  onChange={(event) =>
                    handleConfigChange('lessonId', event.target.value ? Number(event.target.value) : undefined)
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                  disabled={!config.gradeId || availableLessons.length === 0}
                >
                  <option value="">
                    {!config.gradeId
                      ? 'Chọn khối lớp trước'
                      : availableLessons.length === 0
                      ? 'Không có bài học nào'
                      : 'Chọn bài học (tùy chọn)'}
                  </option>
                  {availableLessons.map((lesson) => (
                    <option key={lesson.id ?? lesson.lessonId} value={lesson.id ?? lesson.lessonId}>
                      {lesson.lessonName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Đoạn văn <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <select
                    value={config.passageId ?? ''}
                    onChange={(event) =>
                      handleConfigChange('passageId', event.target.value ? Number(event.target.value) : undefined)
                    }
                    className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    disabled={isPassagesLoading}
                  >
                    <option value="">
                      {isPassagesLoading 
                        ? 'Đang tải...' 
                        : filteredPassages.length === 0
                        ? (config.gradeId || config.lessonId) 
                          ? 'Không có đoạn văn phù hợp' 
                          : 'Chọn đoạn văn'
                        : 'Chọn đoạn văn'}
                    </option>
                    {filteredPassages.map((passage) => (
                      <option key={passage.id} value={passage.id}>
                        {passage.title || `Đoạn văn #${passage.id}`}
                      </option>
                    ))}
                  </select>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fetchPassages()}
                    disabled={isPassagesLoading}
                  >
                    <RefreshCcw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {selectedPassage && (
              <div className="rounded-xl border border-white/80 bg-white/80 p-4 shadow-inner space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg bg-white p-3 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                      Khối lớp áp dụng
                    </p>
                    <p className="text-sm font-semibold text-gray-900">{gradeLabel}</p>
                  </div>
                  <div className="rounded-lg bg-white p-3 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                      Bài học liên quan
                    </p>
                    <p className="text-sm font-semibold text-gray-900">{lessonLabel}</p>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-800 mb-2">
                    {selectedPassage.title || `Đoạn văn #${selectedPassage.id}`}
                  </h4>
                  <div
                    className="prose prose-sm max-w-none text-gray-700"
                    dangerouslySetInnerHTML={{ __html: selectedPassage.content }}
                  />
                </div>

                {/* AI Generate Section */}
                <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-blue-600" />
                    <h4 className="text-sm font-semibold text-gray-900">
                      Tạo câu hỏi bằng AI
                    </h4>
                  </div>
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Mức độ <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={generateConfig.levelId || ''}
                          onChange={(e) =>
                            setGenerateConfig((prev) => ({
                              ...prev,
                              levelId: e.target.value ? Number(e.target.value) : undefined,
                            }))
                          }
                          className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Chọn mức độ</option>
                          {questionLevels
                            .filter((level) => !level.isDeleted && level.isActive)
                            .map((level) => (
                              <option key={level.id} value={level.id}>
                                {level.name}
                              </option>
                            ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Loại câu hỏi <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={generateConfig.questionType || ''}
                          onChange={(e) =>
                            setGenerateConfig((prev) => ({
                              ...prev,
                              questionType: e.target.value || undefined,
                            }))
                          }
                          className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                          disabled={isWritingSkill}
                        >
                          <option value="">Chọn loại</option>
                          {questionTypeDetails.map((type) => (
                            <option key={type.name} value={type.name}>
                              {type.displayName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Số lượng <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={generateConfig.count}
                          onChange={(e) =>
                            setGenerateConfig((prev) => ({
                              ...prev,
                              count: Math.max(1, Math.min(10, Number(e.target.value) || 1)),
                            }))
                          }
                          className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Lệnh AI (tùy chọn)
                      </label>
                      <textarea
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="Ví dụ: Tạo câu hỏi về ý nghĩa của đoạn văn, tập trung vào nhân vật chính..."
                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500 min-h-[80px]"
                      />
                      <p className="mt-1 text-[10px] text-gray-500">
                        Nhập hướng dẫn cụ thể cho AI để tạo câu hỏi phù hợp với bài đọc
                      </p>
                    </div>
                    <Button
                      type="button"
                      onClick={handleGenerateQuestions}
                      disabled={isGenerating || !generateConfig.levelId || !generateConfig.questionType}
                      className="w-full flex items-center justify-center gap-2"
                    >
                      <Sparkles className="h-4 w-4" />
                      {isGenerating ? 'Đang tạo câu hỏi...' : `Tạo ${generateConfig.count} câu hỏi bằng AI`}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Draft list */}
          <div className="space-y-4">
            {drafts.map((draft, index) => {
              const detail = getQuestionTypeDetail(draft.questionType);
              const showOptions = shouldShowOptions(draft);

              return (
                <div
                  key={draft.localId}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Câu hỏi #{index + 1}</p>
                      <p className="text-xs text-gray-500">
                        Tùy chỉnh nội dung câu hỏi. Mức độ và loại câu hỏi bắt buộc.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-600">
                        {(detail?.displayName ?? draft.questionType) || 'Chưa chọn loại'}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeDraft(draft.localId)}
                        disabled={drafts.length === 1}
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Loại câu hỏi <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={draft.questionType}
                        onChange={(event) =>
                          updateDraft(draft.localId, 'questionType', event.target.value)
                        }
                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                        disabled={isWritingSkill}
                      >
                        <option value="">Chọn loại câu hỏi</option>
                        {questionTypeDetails.map((type) => (
                          <option key={type.name} value={type.name}>
                            {type.displayName}
                          </option>
                        ))}
                      </select>
                      {isWritingSkill && (
                        <p className="mt-1 text-xs text-gray-500">
                          Kỹ năng viết luôn sử dụng dạng <strong>Tự luận</strong>.
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mức độ <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={draft.levelId || ''}
                        onChange={(event) =>
                          updateDraft(draft.localId, 'levelId', event.target.value ? Number(event.target.value) : 0)
                        }
                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Chọn mức độ</option>
                        {questionLevels
                          .filter((level) => !level.isDeleted && level.isActive)
                          .map((level) => (
                            <option key={level.id} value={level.id}>
                              {level.name}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nội dung câu hỏi <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={draft.questionText}
                      onChange={(event) => updateDraft(draft.localId, 'questionText', event.target.value)}
                      placeholder="Nhập nội dung câu hỏi..."
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 min-h-[120px]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Giải thích</label>
                    <textarea
                      value={draft.explanationText}
                      onChange={(event) =>
                        updateDraft(draft.localId, 'explanationText', event.target.value)
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 min-h-[80px]"
                      placeholder="Nhập giải thích cho câu hỏi (tùy chọn)"
                    />
                  </div>

                  {showOptions && (
                    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-gray-900">
                          Các lựa chọn <span className="text-red-500">*</span>
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => addDraftOption(draft.localId)}
                          className="flex items-center gap-1"
                        >
                          <Plus className="h-4 w-4" />
                          Thêm lựa chọn
                        </Button>
                      </div>
                      <div className="space-y-3">
                        {(draft.options ?? []).map((option, optionIndex) => (
                          <div
                            key={`${draft.localId}-option-${optionIndex}`}
                            className="rounded-lg border border-gray-200 bg-white p-3"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-sm font-semibold text-gray-800">
                                Lựa chọn {optionIndex + 1}
                              </p>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeDraftOption(draft.localId, optionIndex)}
                                className="text-red-500 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>

                            <div className="space-y-2">
                              <Input
                                value={option.optionText}
                                onChange={(event) =>
                                  updateDraftOption(
                                    draft.localId,
                                    optionIndex,
                                    'optionText',
                                    event.target.value,
                                  )
                                }
                                placeholder="Nội dung lựa chọn"
                              />
                              <textarea
                                value={option.explanationOption}
                                onChange={(event) =>
                                  updateDraftOption(
                                    draft.localId,
                                    optionIndex,
                                    'explanationOption',
                                    event.target.value,
                                  )
                                }
                                className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 min-h-[60px]"
                                placeholder="Giải thích (tùy chọn)"
                              />
                              <label className="flex items-center gap-2 text-sm text-gray-700">
                                <input
                                  type="checkbox"
                                  checked={option.isCorrect}
                                  onChange={(event) =>
                                    updateDraftOption(
                                      draft.localId,
                                      optionIndex,
                                      'isCorrect',
                                      event.target.checked,
                                    )
                                  }
                                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                Là đáp án đúng
                              </label>
                            </div>
                          </div>
                        ))}

                        {(!draft.options || draft.options.length === 0) && (
                          <div className="rounded-lg border-2 border-dashed border-gray-300 bg-white px-4 py-6 text-center text-sm text-gray-500">
                            Chưa có lựa chọn nào. Nhấn "Thêm lựa chọn" để bắt đầu.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <Button
              type="button"
              variant="outline"
              onClick={addDraft}
              className="flex w-full items-center justify-center gap-2 border-dashed"
            >
              <Plus className="h-4 w-4" />
              Thêm câu hỏi mới
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-6 py-4">
          <div className="text-sm text-gray-600">
            Bạn đang chuẩn bị tạo{' '}
            <span className="font-semibold text-gray-900">{drafts.length} câu hỏi</span> cho đoạn văn
            đã chọn.
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
              Hủy
            </Button>
            <Button onClick={handleSaveAll} disabled={isSubmitting}>
              <Save className="mr-2 h-4 w-4" />
              {isSubmitting ? 'Đang lưu...' : 'Tạo tất cả câu hỏi'}
            </Button>
          </div>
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



