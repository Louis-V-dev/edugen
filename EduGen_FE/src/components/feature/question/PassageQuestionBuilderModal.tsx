import { useEffect, useMemo, useState } from 'react';
import { X, Plus, Trash2, Save, ArrowLeft, RefreshCcw } from 'lucide-react';
import { Snackbar, Alert } from '@mui/material';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { QuillEditor } from '../../common/QuillEditor';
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
    setConfig({
      skillId: initialValues?.skillId,
      gradeId: initialValues?.gradeId ?? (defaultGradeId ?? undefined),
      lessonId: initialValues?.lessonId ?? (defaultLessonId ?? undefined),
      passageId: undefined,
    });
    setDrafts([createEmptyDraft()]);
  }, [initialValues?.skillId, initialValues?.gradeId, initialValues?.lessonId, defaultGradeId, defaultLessonId, isOpen]);

  useEffect(() => {
    if (config.skillId) {
      void fetchPassages(config.skillId);
    }
  }, [config.skillId, fetchPassages]);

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

  const selectedPassage = useMemo(
    () => (config.passageId ? passages.find((passage) => passage.id === config.passageId) : undefined),
    [passages, config.passageId],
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
    setConfig((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'gradeId' ? { lessonId: undefined } : {}),
      ...(field === 'skillId' ? { passageId: undefined } : {}),
    }));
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
    if (!draft.questionText.trim()) {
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
    if (!config.skillId) {
      showFeedback('Vui lòng chọn kỹ năng cho bộ câu hỏi này', 'warning');
      return;
    }
    if (!config.passageId) {
      showFeedback('Vui lòng chọn đoạn văn trước khi lưu', 'warning');
      return;
    }
    if (drafts.length === 0) {
      showFeedback('Vui lòng thêm ít nhất một câu hỏi', 'warning');
      return;
    }

    for (const draft of drafts) {
      const errorMessage = validateDraft(draft);
      if (errorMessage) {
        showFeedback(errorMessage, 'warning');
        return;
      }
    }

    setIsSubmitting(true);
    let successCount = 0;

    try {
      for (const draft of drafts) {
        const payload = {
          questionType: (isWritingSkill ? 'ESSAY' : draft.questionType).toUpperCase(),
          questionText: draft.questionText,
          explanationText: draft.explanationText || '',
          imgUrl: draft.imgUrl || '',
          levelId: draft.levelId,
          gradeId: config.gradeId,
          lessonId: config.lessonId,
          skillId: config.skillId,
          passageId: config.passageId,
          creationOptionRequests: shouldShowOptions(draft)
            ? draft.options?.map((option) => ({
                optionText: option.optionText,
                explanationOption: option.explanationOption || '',
                isCorrect: option.isCorrect,
              })) ?? []
            : [],
        };

        const response = await questionService.createQuestion(payload);
        if (!response.success) {
          throw new Error(response.message || 'Không thể tạo câu hỏi');
        }
        successCount += 1;
      }

      showFeedback(`Đã tạo thành công ${successCount} câu hỏi cho bài đọc này`, 'success');
      onBulkCreateSuccess?.(successCount);
      onClose();
    } catch (error) {
      console.error('Bulk create error:', error);
      const message = error instanceof Error ? error.message : 'Không thể tạo câu hỏi';
      showFeedback(message, 'error');
    } finally {
      setIsSubmitting(false);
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
                    disabled={!config.skillId || isPassagesLoading}
                  >
                    <option value="">
                      {!config.skillId
                        ? 'Chọn kỹ năng trước'
                        : isPassagesLoading
                        ? 'Đang tải...'
                        : 'Chọn đoạn văn'}
                    </option>
                    {passages.map((passage) => (
                      <option key={passage.id} value={passage.id}>
                        {passage.title || `Đoạn văn #${passage.id}`}
                      </option>
                    ))}
                  </select>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => config.skillId && fetchPassages(config.skillId)}
                    disabled={!config.skillId || isPassagesLoading}
                  >
                    <RefreshCcw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {selectedPassage && (
              <div className="rounded-xl border border-white/80 bg-white/80 p-4 shadow-inner space-y-3">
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
                    <QuillEditor
                      value={draft.questionText}
                      onChange={(value) => updateDraft(draft.localId, 'questionText', value)}
                      placeholder="Nhập nội dung câu hỏi..."
                      height={180}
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



