import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { matrixService } from '../../../services/matrixService';
import { examService } from '../../../services/examService';
import { classroomService } from '../../../services/classroomService';
import { gradeService } from '../../../services/gradeService';
import { matrixDetailService } from '../../../services/matrixDetailService';
import { questionService } from '../../../services/questionService';
import { passageService } from '../../../services/passageService';
import { useQuestionMetadata } from '../../../hooks/useQuestionMetadata';
import { QuestionDetailModal } from '../../common/QuestionDetailModal';
import type { Passage } from '../../../types/passage';
import { QuestionFormModal } from '../../feature/question/QuestionFormModal';
import { QuestionBankPickerModal } from './QuestionBankPickerModal';
import type {
  MatrixResponse,
  MatrixDetailResponse,
  MatrixDetailResponse as MatrixDetailRow,
  MatrixDetailInfo,
  MatrixTopicGroup,
  ExamRequest,
  ExamResponseDto,
  ClassroomResponse,
  GradeResponse,
  ExamTopicSelectionRequest,
  TopicLesson,
  QuestionForm,
  Question,
} from '../../../types';
import { ASSESSMENT_TYPES, getAssessmentTypeLabel } from '../../../constants/assessmentTypes';
import { QUESTION_TYPE_DETAILS } from '../../../constants/questionTypes';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { Eye, Plus } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  renderAsPage?: boolean;
  examId?: number | null;
  exam?: ExamResponseDto | null;
}

const DEFAULT_DURATION = 45;

type ClassroomMode = 'ALL' | 'SPECIFIC';

type RequirementMap = Map<number, MatrixDetailRow & {
  remaining: number;
  assigned: number;
  topicName: string;
}>;

type QuestionDraft = {
  id: string;
  questionText: string;
  levelName?: string | null;
  levelId?: number | null;
  questionType?: string | null;
  questionTypeId?: number | null;
  source: 'new' | 'bank';
};

const INITIAL_FORM: ExamRequest = {
  matrixId: 0,
  gradeId: null,
  assessmentType: null,
  name: '',
  durationMinutes: DEFAULT_DURATION,
  classroomId: null,
  description: '',
  password: '',
  startTime: null,
  endTime: null,
  alwaysOpen: true,
  allowReviewAnswers: false,
  allowInstantResult: false,
  showScoreDuringExam: false,
  maxAttempts: null, // null = không giới hạn
};

export const ExamFormModal: React.FC<Props> = ({ open, onClose, onCreated, renderAsPage = false, examId, exam: initialExam }) => {
  const isEditMode = examId != null;
  const [activeSection, setActiveSection] = useState<string>('basic');
  const [matrices, setMatrices] = useState<MatrixResponse[]>([]);
  const [classrooms, setClassrooms] = useState<ClassroomResponse[]>([]);
  const [grades, setGrades] = useState<GradeResponse[]>([]);
  const [matrixDetails, setMatrixDetails] = useState<MatrixDetailResponse[]>([]);
  const [selectedMatrix, setSelectedMatrix] = useState<MatrixResponse | null>(null);
  const [matrixRequirements, setMatrixRequirements] = useState<RequirementMap>(new Map());
  const [lessonDrafts, setLessonDrafts] = useState<Record<number, QuestionDraft[]>>({});
  const [classroomMode, setClassroomMode] = useState<ClassroomMode>('ALL');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isLoadingMatrixDetails, setIsLoadingMatrixDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ExamRequest>(() => ({ ...INITIAL_FORM }));
  const [showPassword, setShowPassword] = useState(false);

  const [selectedEntryKeys, setSelectedEntryKeys] = useState<string[]>([]);
  const [entryLessonSelections, setEntryLessonSelections] = useState<Record<string, number[]>>({});
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [questionModalContext, setQuestionModalContext] = useState<{
    topicId: number;
    topicName: string;
    lesson: TopicLesson;
    levelId?: number | null;
    questionType?: string | null;
    passageId?: number | null;
    skillId?: number | null;
  } | null>(null);
  const [isQuestionBankOpen, setIsQuestionBankOpen] = useState(false);
  const [questionBankContext, setQuestionBankContext] = useState<{
    topicId: number;
    topicName: string;
    lesson: TopicLesson;
  } | null>(null);
  const [questionSubmitting, setQuestionSubmitting] = useState(false);
  const { questionLevels, questionTypeDetails, isLoading: isQuestionMetadataLoading } = useQuestionMetadata();
  const resolvedGradeId = form.gradeId ?? selectedMatrix?.gradeId ?? null;
  const canCreateQuestion = !isQuestionMetadataLoading && questionLevels.length > 0;

  // Skill-based selection state
  interface SkillBasedSelection {
    skillId: number;
    skillName: string;
    selectedTopicId: number | null; // Selected topic ID
    lessonId: number | null;
    mode: 'question' | 'passage';
    passageId: number | null;
    selectedTopics: number[];
    selectedQuestions: Record<number, number[]>; // key: matrixDetailId, value: questionIds[]
  }

  interface SkillGroup {
    skillId: number;
    skillName: string;
    details: MatrixDetailInfo[];
    topics: Array<{
      topicId: number;
      topicName: string;
      lessons: TopicLesson[];
    }>;
  }

  const [skillSelections, setSkillSelections] = useState<Record<number, SkillBasedSelection>>({});
  const [availablePassages, setAvailablePassages] = useState<Record<number, Passage[]>>({});
  const [isLoadingPassages, setIsLoadingPassages] = useState<Record<number, boolean>>({});
  const [availableQuestions, setAvailableQuestions] = useState<Record<number, Question[]>>({});
  const [isLoadingQuestions, setLoadingQuestions] = useState<Record<number, boolean>>({});
  // Store questions for each passage (key: `${skillId}-${passageId}`)
  const [passageQuestions, setPassageQuestions] = useState<Record<string, Question[]>>({});
  const [isLoadingPassageQuestions, setIsLoadingPassageQuestions] = useState<Record<string, boolean>>({});
  const [selectedQuestionForDetail, setSelectedQuestionForDetail] = useState<number | null>(null);
  const [isQuestionDetailModalOpen, setIsQuestionDetailModalOpen] = useState(false);
  const populatedExamIdRef = useRef<number | null>(null);

  const scheduleValid = useMemo(() => {
    if (form.alwaysOpen === false) {
      if (!form.startTime || !form.endTime) {
        return false;
      }
      return new Date(form.startTime) <= new Date(form.endTime);
    }
    if (form.startTime && form.endTime) {
      return new Date(form.startTime) <= new Date(form.endTime);
    }
    return true;
  }, [form.alwaysOpen, form.startTime, form.endTime]);

  const handleOpenQuestionModal = (topicId: number, topicName: string, lesson: TopicLesson) => {
    setQuestionModalContext({ topicId, topicName, lesson });
    setIsQuestionModalOpen(true);
  };

  const handleCloseQuestionModal = () => {
    setIsQuestionModalOpen(false);
    setQuestionModalContext(null);
  };

  const handleOpenQuestionBank = (topicId: number, topicName: string, lesson: TopicLesson) => {
    setQuestionBankContext({ topicId, topicName, lesson });
    setIsQuestionBankOpen(true);
  };

  const handleCloseQuestionBank = () => {
    setIsQuestionBankOpen(false);
    setQuestionBankContext(null);
  };

  const handleQuestionSelectedFromBank = (question: Question) => {
    if (!questionBankContext) {
      return;
    }

    const lessonId = questionBankContext.lesson.lessonId;
    const topicId = questionBankContext.topicId;
    const levelId = question.level?.id ?? null;
    const questionTypeLabel = getQuestionTypeLabel(question.questionType ?? '');
    const questionTypeId = getQuestionTypeIdByName(question.questionType ?? '');
    const requirementMatch = { questionTypeId, questionTypeName: questionTypeLabel };

    if (levelId == null) {
      alert('Câu hỏi được chọn không có mức độ. Vui lòng chọn câu hỏi khác.');
      return;
    }

    if (!hasRemainingRequirement(topicId, levelId, requirementMatch)) {
      alert('Các cấu hình trong ma trận đã đủ số câu cho mức độ này. Vui lòng chọn câu hỏi khác.');
      return;
    }

    adjustRequirementCounts(topicId, levelId, requirementMatch, 1);
    addLessonDraft(lessonId, {
      id: question.questionId ? String(question.questionId) : `bank-${Date.now()}`,
      questionText: question.questionText ?? 'Câu hỏi không có nội dung',
      levelName: question.level?.name,
      levelId,
      questionType: questionTypeLabel,
      questionTypeId,
      source: 'bank',
    });
  };


  const handleQuestionModalSubmit = async (formData: QuestionForm) => {
    if (!questionModalContext) {
      return;
    }
    const levelId = formData.levelId;
    const questionTypeLabel = getQuestionTypeLabel(formData.questionType);
    const questionTypeId = getQuestionTypeIdByName(formData.questionType);
    const requirementMatch = { questionTypeId, questionTypeName: questionTypeLabel };

    if (!hasRemainingRequirement(questionModalContext.topicId, levelId, requirementMatch)) {
      alert('Các cấu hình trong ma trận đã đủ số câu cho mức độ này. Vui lòng chọn cấu hình khác hoặc điều chỉnh ma trận.');
      return;
    }

    setQuestionSubmitting(true);
    try {
      const response = await questionService.createQuestion({
        questionType: formData.questionType,
        questionText: formData.questionText,
        explanationText: formData.explanationText,
        imgUrl: formData.imgUrl,
        levelId,
        gradeId: formData.gradeId ?? resolvedGradeId ?? undefined,
        lessonId: questionModalContext.lesson.lessonId,
        creationOptionRequests:
          formData.options?.map((option) => ({
            optionText: option.optionText,
            explanationOption: option.explanationOption,
            isCorrect: option.isCorrect,
          })) ?? [],
      });
      if (response.status >= 400 || response.data?.success === false) {
        const message =
          (response.data as any)?.message ?? response.statusText ?? 'Không thể tạo câu hỏi';
        throw new Error(message);
      }
      
      // Find which skill this lesson belongs to and reload questions
      const lessonId = questionModalContext.lesson.lessonId;
      const skillGroup = skillGroups.find(sg => 
        sg.topics.some(t => t.lessons.some(l => l.lessonId === lessonId))
      );
      
      if (skillGroup) {
        // Reload questions for this skill and lesson
        await reloadQuestionsForSkill(skillGroup.skillId, lessonId);
      }
      
      alert('Đã tạo câu hỏi mới. Vui lòng chọn câu hỏi từ danh sách đã được cập nhật.');
      adjustRequirementCounts(questionModalContext.topicId, levelId, requirementMatch, 1);
      addLessonDraft(questionModalContext.lesson.lessonId, {
        id: `new-${Date.now()}`,
        questionText: formData.questionText,
        levelName: questionLevels.find((level) => level.id === levelId)?.name ?? '',
        levelId,
        questionType: questionTypeLabel,
        questionTypeId,
        source: 'new',
      });
      handleCloseQuestionModal();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Không thể tạo câu hỏi';
      alert(message);
    } finally {
      setQuestionSubmitting(false);
    }
  };
  const handleCreateQuestion = () => {
    const queryParams = new URLSearchParams();
    if (form.gradeId) {
      queryParams.set('gradeId', String(form.gradeId));
    }
    window.open(
      queryParams.toString()
        ? `/admin/questions?mode=create&${queryParams.toString()}`
        : '/admin/questions?mode=create',
      '_blank',
      'noopener',
    );
  };

  const handleOpenCreateQuestionFromSkill = (
    skillId: number,
    skillName: string,
    lessonId: number,
    lessonName: string,
    levelId: number | null,
    levelName: string,
    questionType: string | null,
    questionTypeId: number | null,
    matrixDetailId: number,
  ) => {
    // Find the lesson object from skillGroup
    const skillGroup = skillGroups.find(sg => sg.skillId === skillId);
    const lesson = skillGroup?.topics
      .flatMap(t => t.lessons)
      .find(l => l.lessonId === lessonId);

    if (lesson) {
      // Use existing question modal context structure with additional info
      setQuestionModalContext({
        topicId: skillGroup?.topics[0]?.topicId ?? 0,
        topicName: skillGroup?.topics[0]?.topicName ?? skillName,
        lesson: {
          lessonId,
          lessonName,
          lessonOrder: lesson.lessonOrder,
        },
        levelId: levelId ?? undefined,
        questionType: questionType ?? undefined,
        skillId: skillId,
      });
      setIsQuestionModalOpen(true);
    } else {
      // Fallback: create a minimal context
      setQuestionModalContext({
        topicId: 0,
        topicName: skillName,
        lesson: {
          lessonId,
          lessonName,
          lessonOrder: null,
        },
        levelId: levelId ?? undefined,
        questionType: questionType ?? undefined,
        skillId: skillId,
      });
      setIsQuestionModalOpen(true);
    }
  };

  // Load exam data when in edit mode
  useEffect(() => {
    if (!open || !isEditMode || !initialExam) {
      // Reset flag when not in edit mode or exam is not available
      if (!isEditMode || !initialExam) {
        populatedExamIdRef.current = null;
      }
      return;
    }

    // Only populate once per exam (check by exam ID)
    if (populatedExamIdRef.current === initialExam.id) {
      return;
    }

    // Populate form with exam data
    const matrixId = initialExam.matrix?.id ?? 0;
    setForm({
      matrixId,
      gradeId: initialExam.gradeId ?? null,
      curriculumSemesterId: initialExam.curriculumSemesterId ?? null,
      lessonId: initialExam.lessonId ?? null,
      lessonPlanId: initialExam.lessonPlanId ?? null,
      classroomId: initialExam.classroomId ?? null,
      assessmentType: initialExam.matrix?.assessmentType ?? null,
      name: initialExam.name ?? '',
      description: initialExam.description ?? '',
      durationMinutes: initialExam.durationMinutes ?? DEFAULT_DURATION,
      password: initialExam.password ?? '',
      startTime: initialExam.startTime ?? null,
      endTime: initialExam.endTime ?? null,
      alwaysOpen: initialExam.alwaysOpen ?? true,
      allowReviewAnswers: initialExam.allowReviewAnswers ?? false,
      allowInstantResult: initialExam.allowInstantResult ?? false,
      showScoreDuringExam: initialExam.showScoreDuringExam ?? false,
      maxAttempts: initialExam.maxAttempts ?? null,
    });

    // Set selected matrix
    if (initialExam.matrix) {
      setSelectedMatrix(initialExam.matrix as MatrixResponse);
    }

    // Set classroom mode
    if (initialExam.classroomId) {
      setClassroomMode('SPECIFIC');
    } else {
      setClassroomMode('ALL');
    }

    // Mark as populated for this exam
    populatedExamIdRef.current = initialExam.id;
  }, [open, isEditMode, initialExam]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const loadInitialData = async () => {
      setIsLoadingList(true);
      try {
        const [matrixData, classroomData, gradeData] = await Promise.all([
          matrixService.getMatrices(),
          classroomService.getTeacherClassrooms(),
          gradeService.getGrades(),
        ]);

        setMatrices(Array.isArray(matrixData) ? matrixData : []);
        setClassrooms(Array.isArray(classroomData) ? classroomData : []);
        setGrades(Array.isArray(gradeData) ? gradeData : []);
      } catch (err) {
        console.error('Không thể tải dữ liệu khởi tạo:', err);
        if (!error) {
          setError('Không thể tải dữ liệu khởi tạo. Vui lòng thử lại.');
        }
      } finally {
        setIsLoadingList(false);
      }
    };

    void loadInitialData();
  }, [open]);

  useEffect(() => {
    if (!open || form.matrixId <= 0) {
      setSelectedMatrix(null);
      setMatrixDetails([]);
      setMatrixRequirements(new Map());
      setLessonDrafts({});
      setSelectedEntryKeys([]);
      setEntryLessonSelections({});
      return;
    }

    const loadMatrixDetail = async () => {
      setIsLoadingMatrixDetails(true);
      try {
        const detail = await matrixService.getMatrix(form.matrixId);
        setSelectedMatrix(detail);

        const matrixDetailPage = await matrixDetailService.searchMatrixDetails({
          matrixId: detail.id,
          page: 0,
          size: 1000,
        });
        const detailRows = matrixDetailPage.data ?? [];
        setMatrixDetails(detailRows);
        const requirementEntries: RequirementMap = new Map();
        detailRows.forEach((row) => {
          requirementEntries.set(row.id, {
            ...row,
            assigned: 0,
            remaining: row.quantity ?? 0,
            topicName:
              row.topics && row.topics.length > 0
                ? row.topics.map((topic) => topic.topicName).filter(Boolean).join(', ')
                : 'Chưa gán chủ đề',
          });
        });
        setMatrixRequirements(requirementEntries);

        setSelectedEntryKeys([]);
        setEntryLessonSelections({});
        setError(null);
      } catch (err) {
        console.error('Không thể tải chi tiết ma trận:', err);
        const message = err instanceof Error ? err.message : 'Không thể tải chi tiết ma trận đã chọn';
        setError(message);
        setSelectedMatrix(null);
        setMatrixDetails([]);
        setSelectedEntryKeys([]);
        setEntryLessonSelections({});
      } finally {
        setIsLoadingMatrixDetails(false);
      }
    };

    void loadMatrixDetail();
  }, [open, form.matrixId]);

  // Load selected questions from exam when in edit mode
  useEffect(() => {
    if (!open || !isEditMode || !initialExam || !matrixDetails || matrixDetails.length === 0) {
      return;
    }

    // Create a map of requirementId -> { matrixDetailId, skillId }
    const requirementMap = new Map<number, { matrixDetailId: number; skillId: number }>();
    
    if (initialExam.requirements && initialExam.requirements.length > 0) {
      initialExam.requirements.forEach((req) => {
        if (req.matrixDetailId && req.skillId) {
          requirementMap.set(req.id, {
            matrixDetailId: req.matrixDetailId,
            skillId: req.skillId,
          });
        }
      });
    }

    // If no requirements, try to map from matrix details directly
    if (requirementMap.size === 0 && initialExam.examQuestions && initialExam.examQuestions.length > 0) {
      // Try to find matrixDetailId from examQuestions by matching topicId, levelId, questionType
      initialExam.examQuestions.forEach((eq) => {
        if (eq.examRequirementId) {
          // Find matching matrix detail
          const matchingDetail = matrixDetails.find((detail) => {
            const topicMatch = !eq.topicId || !detail.topicId || detail.topicId === eq.topicId;
            const levelMatch = !eq.levelId || !detail.levelId || detail.levelId === eq.levelId;
            const typeMatch = !eq.questionType || !detail.questionTypeName || detail.questionTypeName === eq.questionType;
            return topicMatch && levelMatch && typeMatch && detail.skillId;
          });

          if (matchingDetail && matchingDetail.skillId) {
            requirementMap.set(eq.examRequirementId, {
              matrixDetailId: matchingDetail.id,
              skillId: matchingDetail.skillId,
            });
          }
        }
      });
    }

    // Group questions by skillId and matrixDetailId
    const skillSelectionsMap: Record<number, SkillBasedSelection> = {};

    if (initialExam.examQuestions && initialExam.examQuestions.length > 0) {
      initialExam.examQuestions.forEach((eq) => {
        if (!eq.examRequirementId || !eq.questionId) return;

        const requirementInfo = requirementMap.get(eq.examRequirementId);
        if (!requirementInfo) return;

        const { skillId, matrixDetailId } = requirementInfo;

        // Get or create skill selection
        if (!skillSelectionsMap[skillId]) {
          const skillName = matrixDetails.find((d) => d.skillId === skillId)?.skillName ?? `Kỹ năng ${skillId}`;
          skillSelectionsMap[skillId] = {
            skillId,
            skillName,
            selectedTopicId: null,
            lessonId: null,
            mode: 'question',
            passageId: null,
            selectedTopics: [],
            selectedQuestions: {},
          };
        }

        // Add question to the appropriate matrixDetailId
        const selection = skillSelectionsMap[skillId];
        if (!selection.selectedQuestions[matrixDetailId]) {
          selection.selectedQuestions[matrixDetailId] = [];
        }
        if (!selection.selectedQuestions[matrixDetailId].includes(eq.questionId)) {
          selection.selectedQuestions[matrixDetailId].push(eq.questionId);
        }

        // Add topic if exists
        if (eq.topicId && !selection.selectedTopics.includes(eq.topicId)) {
          selection.selectedTopics.push(eq.topicId);
        }
      });
    }

    // Update skillSelections state
    if (Object.keys(skillSelectionsMap).length > 0) {
      setSkillSelections(skillSelectionsMap);
    }
  }, [open, isEditMode, initialExam, matrixDetails]);

  // Group matrixDetails by skill (dynamically from matrix) - MOVED UP
  const skillGroups = useMemo<SkillGroup[]>(() => {
    if (!matrixDetails || matrixDetails.length === 0) {
      return [];
    }

    const skillMap = new Map<number, SkillGroup>();

    matrixDetails.forEach((detail) => {
      const skillId = detail.skillId;
      if (!skillId) return; // Skip if no skillId

      const skillName = detail.skillName ?? `Kỹ năng ${skillId}`;
      
      let skillGroup = skillMap.get(skillId);
      if (!skillGroup) {
        skillGroup = {
          skillId,
          skillName,
          details: [],
          topics: [],
        };
        skillMap.set(skillId, skillGroup);
      }

      const detailInfo: MatrixDetailInfo = {
        id: detail.id ?? 0,
        topicId: 0,
        topicName: '',
        levelId: detail.levelId ?? null,
        levelName: detail.levelName ?? '—',
        questionTypeId: detail.questionTypeId ?? null,
        questionTypeName: detail.questionTypeName ?? '—',
        skillId: detail.skillId ?? null,
        skillName: detail.skillName ?? '—',
        quantity: detail.quantity ?? 0,
      };

      skillGroup.details.push(detailInfo);

      // Group by topics
      const detailTopics = detail.topics ?? [];
      detailTopics.forEach((topic) => {
        if (!topic?.topicId) return;

        let topicEntry = skillGroup.topics.find(t => t.topicId === topic.topicId);
        if (!topicEntry) {
          topicEntry = {
            topicId: topic.topicId,
            topicName: topic.topicName ?? `Chủ đề ${topic.topicId}`,
            lessons: [],
          };
          skillGroup.topics.push(topicEntry);
        }

        // Add lessons
        (topic.lessons ?? []).forEach((lesson) => {
          if (lesson?.lessonId == null) return;
          const lessonExists = topicEntry.lessons.some(l => l.lessonId === lesson.lessonId);
          if (!lessonExists) {
            topicEntry.lessons.push({
              lessonId: lesson.lessonId,
              lessonName: lesson.lessonName ?? `Bài học ${lesson.lessonId}`,
              lessonOrder: lesson.lessonOrder ?? null,
            });
          }
        });
      });
    });

    // Return all skills from matrix, sorted by skillId
    return Array.from(skillMap.values()).sort((a, b) => a.skillId - b.skillId);
  }, [matrixDetails]);

  // Function to reload questions for a specific skill and lesson
  const reloadQuestionsForSkill = useCallback(async (skillId: number, lessonId: number) => {
    const skillGroup = skillGroups.find((sg) => sg.skillId === skillId);
    if (!skillGroup) return;

    const questionsMap: Record<number, Question[]> = {};

    for (const detail of skillGroup.details) {
      if (!detail.levelId || !detail.questionTypeId) continue;

      setLoadingQuestions((prev) => ({ ...prev, [detail.id]: true }));

      try {
        const questionType = questionTypeDetails.find((qt) => qt.id === detail.questionTypeId)?.name;
        if (!questionType) {
          setLoadingQuestions((prev) => ({ ...prev, [detail.id]: false }));
          continue;
        }

        const response = await questionService.searchQuestions({
          lessonId,
          levelId: detail.levelId,
          questionType,
          status: 'APPROVED',
          size: 100,
          skillId: skillId,
        });

        if (response.data?.success && response.data.data?.data) {
          const filteredQuestions = response.data.data.data.filter((q) => {
            if (q.skillId) {
              return q.skillId === skillId;
            }
            return true;
          });
          questionsMap[detail.id] = filteredQuestions;
        } else {
          questionsMap[detail.id] = [];
        }
      } catch (err) {
        console.error(`Error reloading questions for requirement ${detail.id}:`, err);
        questionsMap[detail.id] = [];
      } finally {
        setLoadingQuestions((prev) => ({ ...prev, [detail.id]: false }));
      }
    }

    setAvailableQuestions((prev) => ({ ...prev, ...questionsMap }));
  }, [skillGroups, questionTypeDetails]);

  // Initialize skillSelections from skillGroups when matrixDetails change
  useEffect(() => {
    if (skillGroups.length === 0) {
      setSkillSelections({});
      return;
    }

    setSkillSelections((prev) => {
      const updated: Record<number, SkillBasedSelection> = { ...prev };
      
      skillGroups.forEach((skillGroup) => {
        if (!updated[skillGroup.skillId]) {
          // Initialize new skill selection
          updated[skillGroup.skillId] = {
            skillId: skillGroup.skillId,
            skillName: skillGroup.skillName,
            selectedTopicId: null,
            lessonId: null,
            mode: 'question',
            passageId: null,
            selectedTopics: [],
            selectedQuestions: {},
          };
        } else {
          // Update skillName if it changed
          updated[skillGroup.skillId].skillName = skillGroup.skillName;
        }
      });

      // Remove skills that are no longer in the matrix
      Object.keys(updated).forEach((key) => {
        const skillId = Number(key);
        if (!skillGroups.find(sg => sg.skillId === skillId)) {
          delete updated[skillId];
        }
      });

      return updated;
    });
  }, [skillGroups]);

  // Create a stable key for each skill selection based on lessonId and mode only
  // This prevents re-loading when selectedQuestions changes
  // We only track lessonId and mode, not selectedQuestions
  const skillSelectionKeys = useMemo(() => {
    return Object.values(skillSelections)
      .filter((selection) => selection.lessonId && selection.mode === 'question')
      .map((selection) => `${selection.skillId}-${selection.lessonId}-${selection.mode}`)
      .sort()
      .join(',');
  }, [
    // Only depend on lessonId and mode, not selectedQuestions
    // Create a dependency array that only changes when lessonId or mode changes
    Object.values(skillSelections)
      .map((s) => `${s.skillId}-${s.lessonId}-${s.mode}`)
      .sort()
      .join(','),
  ]);

  // Load questions for each matrix requirement when lesson is selected and mode is 'question'
  // Only trigger when lessonId or mode changes, NOT when selectedQuestions changes
  useEffect(() => {
    const loadQuestionsForSkill = async (skillId: number, lessonId: number, skillDetails: MatrixDetailInfo[]) => {
      const questionsMap: Record<number, Question[]> = {};
      const loadingMap: Record<number, boolean> = {};

      for (const detail of skillDetails) {
        if (!detail.levelId || !detail.questionTypeId) continue;

        loadingMap[detail.id] = true;
        setLoadingQuestions((prev) => ({ ...prev, [detail.id]: true }));

        try {
          // Get questionType name from questionTypeId
          const questionType = questionTypeDetails.find((qt) => qt.id === detail.questionTypeId)?.name;
          if (!questionType) {
            loadingMap[detail.id] = false;
            setLoadingQuestions((prev) => ({ ...prev, [detail.id]: false }));
            continue;
          }

          const response = await questionService.searchQuestions({
            lessonId,
            levelId: detail.levelId,
            questionType,
            status: 'APPROVED',
            size: 100, // Get more questions to choose from
            skillId: skillId, // Ensure skillId is passed to backend search
          });

          if (response.data?.success && response.data.data?.data) {
            // Filter questions by skillId if question has skillId
            const filteredQuestions = response.data.data.data.filter((q) => {
              // If question has skillId, it must match
              if (q.skillId) {
                return q.skillId === skillId;
              }
              // If question doesn't have skillId, include it (for backward compatibility)
              return true;
            });

            questionsMap[detail.id] = filteredQuestions;
          } else {
            questionsMap[detail.id] = [];
          }
        } catch (err) {
          console.error(`Error loading questions for requirement ${detail.id}:`, err);
          questionsMap[detail.id] = [];
        } finally {
          loadingMap[detail.id] = false;
          setLoadingQuestions((prev) => ({ ...prev, [detail.id]: false }));
        }
      }

      setAvailableQuestions((prev) => ({ ...prev, ...questionsMap }));
    };

    // Load questions for each skill selection that has lessonId and mode is 'question'
    Object.values(skillSelections).forEach((selection) => {
      if (selection.lessonId && selection.mode === 'question') {
        const skillGroup = skillGroups.find((sg) => sg.skillId === selection.skillId);
        if (skillGroup) {
          loadQuestionsForSkill(selection.skillId, selection.lessonId, skillGroup.details);
        }
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skillSelectionKeys, skillGroups, questionTypeDetails]);

  // Load passages when lesson is selected and mode is 'passage'
  useEffect(() => {
    const loadPassagesForSkill = async (skillId: number, lessonId: number) => {
      setIsLoadingPassages((prev) => ({ ...prev, [skillId]: true }));
      try {
        const response = await passageService.getPassages({ skillId });
        if (response.success && response.data) {
          // Filter passages by lessonId
          const filteredPassages = response.data.filter(
            (passage) => passage.lessonId === lessonId
          );
          setAvailablePassages((prev) => ({ ...prev, [skillId]: filteredPassages }));
        } else {
          setAvailablePassages((prev) => ({ ...prev, [skillId]: [] }));
        }
      } catch (err) {
        console.error(`Error loading passages for skill ${skillId}:`, err);
        setAvailablePassages((prev) => ({ ...prev, [skillId]: [] }));
      } finally {
        setIsLoadingPassages((prev) => ({ ...prev, [skillId]: false }));
      }
    };

    // Load passages for all skill selections that have lessonId and mode is 'passage'
    Object.values(skillSelections).forEach((selection) => {
      if (selection.lessonId && selection.mode === 'passage') {
        loadPassagesForSkill(selection.skillId, selection.lessonId);
      }
    });
  }, [skillSelections]);

  // Load questions for a passage
  const loadPassageQuestions = useCallback(async (skillId: number, passageId: number, lessonId: number) => {
    const key = `${skillId}-${passageId}`;
    
    // Set loading state
    setIsLoadingPassageQuestions((prev) => ({ ...prev, [key]: true }));
    
    try {
      const response = await questionService.searchQuestions({
        lessonId,
        passageId,
        size: 100,
        skillId: skillId,
      });
      
      if (response.data?.success && response.data.data?.data) {
        const questions = response.data.data.data.filter((q) => {
          if (q.skillId && q.skillId !== skillId) return false;
          return true;
        });
        
        setPassageQuestions((prev) => ({
          ...prev,
          [key]: questions,
        }));
        
        console.log(`✅ Loaded ${questions.length} questions for passage ${passageId} in skill ${skillId}`);
      } else {
        setPassageQuestions((prev) => ({
          ...prev,
          [key]: [],
        }));
      }
    } catch (err) {
      console.error(`Error loading passage questions for skill ${skillId}, passage ${passageId}:`, err);
      setPassageQuestions((prev) => ({
        ...prev,
        [key]: [],
      }));
    } finally {
      setIsLoadingPassageQuestions((prev) => ({ ...prev, [key]: false }));
    }
  }, []);

  // Handlers for skill-based selection
  const handleSkillTopicChange = useCallback((skillId: number, topicId: number | null) => {
    setSkillSelections((prev) => {
      const selection = prev[skillId];
      if (!selection) return prev;

      const newSelection: SkillBasedSelection = {
        ...selection,
        selectedTopicId: topicId,
        lessonId: null, // Reset lesson when topic changes
        selectedTopics: topicId ? [topicId] : [],
        selectedQuestions: {}, // Reset selected questions when topic changes
        passageId: null, // Reset passage when topic changes
      };

      return { ...prev, [skillId]: newSelection };
    });
  }, []);

  const handleSkillLessonChange = useCallback((skillId: number, lessonId: number | null) => {
    setSkillSelections((prev) => {
      const currentSelection = prev[skillId];
      const skillGroup = skillGroups.find(sg => sg.skillId === skillId);
      let selectedTopics: number[] = currentSelection?.selectedTopics ?? [];
      
      // Auto-select topic when lesson is selected (if not already selected)
      if (lessonId && skillGroup && selectedTopics.length === 0) {
        // Find the lesson and its topicId
        for (const topic of skillGroup.topics) {
          const lesson = topic.lessons.find(l => l.lessonId === lessonId);
          if (lesson) {
            selectedTopics = [topic.topicId];
            break;
          }
        }
      }
      
      const newSelection = {
        ...currentSelection,
        selectedTopicId: selectedTopics.length > 0 ? selectedTopics[0] : currentSelection?.selectedTopicId ?? null,
        lessonId,
        selectedTopics,
        selectedQuestions: {}, // Reset selected questions when lesson changes
      };
      
      // Reload passage questions if passage is already selected
      if (newSelection.passageId && lessonId) {
        void loadPassageQuestions(skillId, newSelection.passageId, lessonId);
      }
      
      return {
        ...prev,
        [skillId]: newSelection,
      };
    });
  }, [skillGroups, loadPassageQuestions]);

  const handleSkillModeChange = useCallback((skillId: number, mode: 'question' | 'passage') => {
    setSkillSelections((prev) => ({
      ...prev,
      [skillId]: {
        ...prev[skillId],
        mode,
        passageId: mode === 'passage' ? prev[skillId]?.passageId : null,
        selectedQuestions: mode === 'passage' ? {} : prev[skillId]?.selectedQuestions ?? {},
      },
    }));
  }, []);

  const handleSkillPassageChange = useCallback((skillId: number, passageId: number | null) => {
    setSkillSelections((prev) => {
      const currentSelection = prev[skillId];
      if (!currentSelection) return prev;
      
      const newSelection = {
        ...currentSelection,
        passageId,
      };
      
      // Load questions for the passage if selected
      if (passageId && currentSelection.lessonId) {
        void loadPassageQuestions(skillId, passageId, currentSelection.lessonId);
      }
      
      return {
        ...prev,
        [skillId]: newSelection,
      };
    });
  }, [loadPassageQuestions]);

  const handleQuestionSelection = useCallback((skillId: number, matrixDetailId: number, questionIdsOrUpdater: number[] | ((prev: number[]) => number[])) => {
    setSkillSelections((prev) => {
      const currentSelection = prev[skillId];
      if (!currentSelection) return prev;
      
      const currentIds = currentSelection.selectedQuestions[matrixDetailId] || [];
      
      // Handle both direct array and updater function
      const newQuestionIds = typeof questionIdsOrUpdater === 'function' 
        ? questionIdsOrUpdater(currentIds)
        : questionIdsOrUpdater;
      
      // Check if the selection actually changed to avoid unnecessary re-renders
      if (currentIds.length === newQuestionIds.length && 
          currentIds.every((id, idx) => id === newQuestionIds[idx])) {
        return prev; // No change, return previous state
      }
      
      return {
        ...prev,
        [skillId]: {
          ...currentSelection,
          selectedQuestions: {
            ...currentSelection.selectedQuestions,
            [matrixDetailId]: newQuestionIds,
          },
        },
      };
    });
  }, []);

  const handleSkillTopicToggle = useCallback((skillId: number, topicId: number, checked: boolean) => {
    setSkillSelections((prev) => {
      const selection = prev[skillId];
      if (!selection) return prev;

      const selectedTopics = checked
        ? [...selection.selectedTopics, topicId]
        : selection.selectedTopics.filter((id) => id !== topicId);

      return {
        ...prev,
        [skillId]: {
          ...selection,
          selectedTopics,
        },
      };
    });
  }, []);

  const handleViewQuestionDetail = useCallback((questionId: number) => {
    setSelectedQuestionForDetail(questionId);
    setIsQuestionDetailModalOpen(true);
  }, []);

  // Handler to fill questions from passage
  const handleFillQuestionsFromPassage = useCallback(async (skillId: number, passageId: number) => {
    const selection = skillSelections[skillId];
    if (!selection || !selection.lessonId) return;

    const skillGroup = skillGroups.find(sg => sg.skillId === skillId);
    if (!skillGroup) return;

    try {
      // Fetch questions for the passage
      const response = await questionService.searchQuestions({
        lessonId: selection.lessonId,
        passageId,
        status: 'APPROVED',
        size: 100,
        skillId: skillId,
      });

      if (response.data?.success && response.data.data?.data) {
        const passageQuestions = response.data.data.data.filter((q) => {
          if (q.skillId && q.skillId !== skillId) return false;
          return true;
        });

        // Match questions to matrix requirements
        const matchedQuestions: Record<number, number[]> = {};

        skillGroup.details.forEach((detail) => {
          if (!detail.levelId || !detail.questionTypeId) return;

          const matchingQuestions = passageQuestions.filter((q) => {
            // Check level
            if (q.levelId !== detail.levelId) return false;
            
            // Check question type
            const questionType = questionTypeDetails.find((qt) => qt.id === detail.questionTypeId)?.name;
            if (questionType && q.questionType !== questionType) return false;

            return true;
          });

          // Limit to required quantity
          const questionIds = matchingQuestions
            .slice(0, detail.quantity)
            .map((q) => q.questionId);

          if (questionIds.length > 0) {
            matchedQuestions[detail.id] = questionIds;
          }
        });

        // Update skill selection with matched questions
        setSkillSelections((prev) => ({
          ...prev,
          [skillId]: {
            ...prev[skillId],
            selectedQuestions: {
              ...prev[skillId]?.selectedQuestions,
              ...matchedQuestions,
            },
          },
        }));
      }
    } catch (err) {
      console.error(`Error filling questions from passage ${passageId}:`, err);
    }
  }, [skillSelections, skillGroups, questionTypeDetails]);

  // Handler to fill questions from passage for a specific matrix detail
  const handleFillQuestionsFromPassageForDetail = useCallback(async (
    skillId: number,
    passageId: number,
    detailId: number,
    levelId: number | null,
    questionTypeId: number | null,
    requiredQuantity: number
  ) => {
    const selection = skillSelections[skillId];
    if (!selection || !selection.lessonId) return;

    try {
      // Fetch questions for the passage
      const response = await questionService.searchQuestions({
        lessonId: selection.lessonId,
        passageId,
        status: 'APPROVED',
        size: 100,
        skillId: skillId,
      });

      if (response.data?.success && response.data.data?.data) {
        const passageQuestions = response.data.data.data.filter((q) => {
          if (q.skillId && q.skillId !== skillId) return false;
          return true;
        });

        // Filter questions by level and question type
        const questionType = questionTypeDetails.find((qt) => qt.id === questionTypeId)?.name;
        const matchingQuestions = passageQuestions.filter((q) => {
          // Check level
          if (levelId && q.levelId !== levelId) return false;
          
          // Check question type
          if (questionType && q.questionType !== questionType) return false;

          return true;
        });

        // Limit to required quantity
        const questionIds = matchingQuestions
          .slice(0, requiredQuantity)
          .map((q) => q.questionId);

        if (questionIds.length > 0) {
          // Update skill selection with matched questions for this detail
          setSkillSelections((prev) => {
            const currentSelection = prev[skillId];
            if (!currentSelection) return prev;
            
            const currentIds = currentSelection.selectedQuestions[detailId] || [];
            const newIds = [...new Set([...currentIds, ...questionIds])].slice(0, requiredQuantity);
            
            return {
              ...prev,
              [skillId]: {
                ...currentSelection,
                selectedQuestions: {
                  ...currentSelection.selectedQuestions,
                  [detailId]: newIds,
                },
              },
            };
          });
        }
      }
    } catch (err) {
      console.error(`Error filling questions from passage ${passageId} for detail ${detailId}:`, err);
    }
  }, [skillSelections, questionTypeDetails]);

  // Handler to reload and auto-fill passage questions for all details after creating new questions
  const handleReloadPassageQuestionsAfterCreate = useCallback(async (
    skillId: number,
    passageId: number,
    lessonId: number
  ) => {
    console.log('🔄 handleReloadPassageQuestionsAfterCreate called:', { skillId, passageId, lessonId });
    
    const selection = skillSelections[skillId];
    if (!selection || !selection.lessonId) {
      console.warn('⚠️ No selection or lessonId found');
      return;
    }

    const skillGroup = skillGroups.find(sg => sg.skillId === skillId);
    if (!skillGroup) {
      console.warn('⚠️ No skillGroup found');
      return;
    }

    try {
      // Wait a bit for backend to process the new questions
      console.log('⏳ Waiting for backend to process new questions...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Fetch all questions for the passage - include both APPROVED and PENDING_APPROVAL
      // First try without status filter to get all questions
      // Retry up to 3 times if no questions found
      let response;
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries) {
        console.log(`🔍 Searching for questions (attempt ${retryCount + 1}/${maxRetries})...`);
        response = await questionService.searchQuestions({
          lessonId,
          passageId,
          size: 100,
          skillId: skillId,
        });
        
        if (response.data?.success && response.data.data?.data && response.data.data.data.length > 0) {
          console.log(`✅ Found ${response.data.data.data.length} questions on attempt ${retryCount + 1}`);
          break;
        }
        
        if (retryCount < maxRetries - 1) {
          console.log(`⏳ No questions found, retrying in 500ms...`);
          await new Promise(resolve => setTimeout(resolve, 500));
        }
        retryCount++;
      }

      console.log('📊 Search response:', {
        success: response?.data?.success,
        totalQuestions: response?.data?.data?.data?.length || 0,
        hasResponse: !!response,
        responseData: response?.data,
      });

      if (response?.data?.success && response.data.data?.data) {
        const passageQuestions = response.data.data.data.filter((q) => {
          if (q.skillId && q.skillId !== skillId) return false;
          return true;
        });

        console.log('📝 Filtered passage questions:', {
          total: passageQuestions.length,
          questions: passageQuestions.map(q => ({
            id: q.questionId,
            levelId: q.levelId,
            questionType: q.questionType,
            status: q.status,
          })),
        });

        // For each detail, try to auto-fill matching questions
        // Use a single state update to batch all changes
        setSkillSelections((prev) => {
          const currentSelection = prev[skillId];
          if (!currentSelection) {
            console.warn(`⚠️ No current selection found for skill ${skillId}`);
            return prev;
          }

          let hasChanges = false;
          const updatedSelectedQuestions = { ...currentSelection.selectedQuestions };

          for (const detail of skillGroup.details) {
            if (!detail.levelId || !detail.questionTypeId) {
              console.log(`⏭️ Skipping detail ${detail.id}: missing levelId or questionTypeId`);
              continue;
            }

            const questionType = questionTypeDetails.find((qt) => qt.id === detail.questionTypeId)?.name;
            if (!questionType) {
              console.warn(`⚠️ Question type not found for detail ${detail.id}, questionTypeId: ${detail.questionTypeId}`);
              continue;
            }

            console.log(`🔍 Checking detail ${detail.id}:`, {
              levelId: detail.levelId,
              levelIdType: typeof detail.levelId,
              questionType,
              questionTypeId: detail.questionTypeId,
              requiredQuantity: detail.quantity,
            });

            // Match questions with flexible comparison
            const matchingQuestions = passageQuestions.filter((q) => {
              // Check level - convert both to numbers for comparison
              const qLevelId = Number(q.levelId);
              const detailLevelId = Number(detail.levelId);
              if (qLevelId !== detailLevelId) {
                return false;
              }
              
              // Check question type - case-insensitive comparison and trim
              const qType = String(q.questionType || '').trim().toUpperCase();
              const detailType = String(questionType || '').trim().toUpperCase();
              if (qType !== detailType) {
                return false;
              }

              return true;
            });

            console.log(`✅ Found ${matchingQuestions.length} matching questions for detail ${detail.id}:`, 
              matchingQuestions.map(q => ({ 
                id: q.questionId, 
                levelId: q.levelId, 
                levelIdType: typeof q.levelId,
                questionType: q.questionType,
                questionTypeOriginal: q.questionType,
              }))
            );

            // Log all questions for debugging
            console.log(`📋 All passage questions for comparison:`, 
              passageQuestions.map(q => ({
                id: q.questionId,
                levelId: q.levelId,
                levelIdType: typeof q.levelId,
                questionType: q.questionType,
                matchesLevel: Number(q.levelId) === Number(detail.levelId),
                matchesType: String(q.questionType || '').trim().toUpperCase() === String(questionType || '').trim().toUpperCase(),
              }))
            );

            const currentIds = updatedSelectedQuestions[detail.id] || [];
            const requiredQuantity = detail.quantity ?? 0;
            const remaining = Math.max(0, requiredQuantity - currentIds.length);

            console.log(`📊 Detail ${detail.id} status:`, {
              currentIds,
              requiredQuantity,
              remaining,
              matchingCount: matchingQuestions.length,
            });

            if (remaining > 0 && matchingQuestions.length > 0) {
              // Get new question IDs that are not already selected
              const newQuestionIds = matchingQuestions
                .filter(q => !currentIds.includes(q.questionId))
                .slice(0, remaining)
                .map((q) => q.questionId);

              console.log(`➕ Adding ${newQuestionIds.length} new questions to detail ${detail.id}:`, newQuestionIds);

              if (newQuestionIds.length > 0) {
                const updatedIds = [...new Set([...currentIds, ...newQuestionIds])].slice(0, requiredQuantity);
                
                console.log(`✅ Updating skill selection for detail ${detail.id}:`, {
                  oldIds: currentIds,
                  newIds: updatedIds,
                });
                
                updatedSelectedQuestions[detail.id] = updatedIds;
                hasChanges = true;
              }
            } else {
              console.log(`ℹ️ Detail ${detail.id}: No new questions to add (remaining: ${remaining}, matching: ${matchingQuestions.length})`);
            }
          }

          if (hasChanges) {
            console.log('🔄 Returning updated skill selection with changes');
            const newState = {
              ...prev,
              [skillId]: {
                ...currentSelection,
                selectedQuestions: updatedSelectedQuestions,
              },
            };
            console.log('📦 New state for skill:', {
              skillId,
              selectedQuestions: newState[skillId]?.selectedQuestions,
              allDetails: Object.keys(updatedSelectedQuestions).map(detailId => ({
                detailId,
                questionIds: updatedSelectedQuestions[detailId],
                count: updatedSelectedQuestions[detailId]?.length || 0,
              })),
            });
            return newState;
          }

          console.log('ℹ️ No changes to skill selection');
          return prev;
        });
        
        // Log final state after update
        console.log('✅ State update completed for skill:', skillId);
        
        // Reload passage questions to refresh the table
        const key = `${skillId}-${passageId}`;
        setPassageQuestions((prev) => {
          // Clear existing questions to force reload
          const { [key]: _, ...rest } = prev;
          return rest;
        });
        void loadPassageQuestions(skillId, passageId, lessonId);
      } else {
        console.warn('⚠️ Search response was not successful or had no data');
      }
    } catch (err) {
      console.error(`❌ Error reloading passage questions after create for skill ${skillId}, passage ${passageId}:`, err);
    }
  }, [skillSelections, skillGroups, questionTypeDetails, loadPassageQuestions]);

  // Handler to open create question modal for passage
  const handleOpenCreateQuestionForPassage = useCallback((
    skillId: number,
    skillName: string,
    lessonId: number,
    lessonName: string,
    passageId: number,
    levelId: number | null,
    levelName: string,
    questionType: string | null,
    questionTypeId: number | null,
    matrixDetailId: number,
  ) => {
    // Find the lesson object from skillGroup
    const skillGroup = skillGroups.find(sg => sg.skillId === skillId);
    const lesson = skillGroup?.topics
      .flatMap(t => t.lessons)
      .find(l => l.lessonId === lessonId);

    if (lesson) {
      // Use existing question modal context structure with additional info including passageId
      setQuestionModalContext({
        topicId: skillGroup?.topics[0]?.topicId ?? 0,
        topicName: skillGroup?.topics[0]?.topicName ?? skillName,
        lesson: {
          lessonId,
          lessonName,
          lessonOrder: lesson.lessonOrder,
        },
        levelId: levelId ?? undefined,
        questionType: questionType ?? undefined,
        passageId: passageId,
        skillId: skillId,
      });
      setIsQuestionModalOpen(true);
    } else {
      // Fallback: create a minimal context
      setQuestionModalContext({
        topicId: 0,
        topicName: skillName,
        lesson: {
          lessonId,
          lessonName,
          lessonOrder: null,
        },
        levelId: levelId ?? undefined,
        questionType: questionType ?? undefined,
        passageId: passageId,
        skillId: skillId,
      });
      setIsQuestionModalOpen(true);
    }
  }, [skillGroups]);

  const handleChange = <K extends keyof ExamRequest>(field: K, value: ExamRequest[K]) => {
    if (field === 'assessmentType') {
      setForm((prev) => ({
        ...prev,
        assessmentType: (value as string) || null,
        matrixId: 0,
        classroomId: null,
        name: '',
      }));
      setSelectedMatrix(null);
      setMatrixDetails([]);
      setSelectedEntryKeys([]);
      setEntryLessonSelections({});
      setClassroomMode('ALL');
      return;
    }

    if (field === 'gradeId') {
      const numericValue = value === null || value === undefined ? null : Number(value);
      setForm((prev) => ({
        ...prev,
        gradeId: numericValue && !Number.isNaN(numericValue) ? numericValue : null,
        matrixId: 0,
        classroomId: null,
        name: '',
      }));
      setSelectedMatrix(null);
      setMatrixDetails([]);
      setSelectedEntryKeys([]);
      setEntryLessonSelections({});
      setClassroomMode('ALL');
      return;
    }

    if (field === 'matrixId') {
      const numericValue = Number(value);
      const matrix = matrices.find((item) => item.id === numericValue) ?? null;
      const shouldResetClassroomMode =
        classroomMode === 'SPECIFIC' && (!matrix || (form.gradeId && matrix.gradeId !== form.gradeId));

      setForm((prev) => ({
        ...prev,
        matrixId: numericValue,
        gradeId: matrix?.gradeId ?? prev.gradeId ?? null,
        classroomId: shouldResetClassroomMode || classroomMode !== 'SPECIFIC' ? null : prev.classroomId,
        name: matrix ? `Đề thi ${matrix.name}` : '',
      }));
      setMatrixDetails(matrix?.details ?? []);
      setSelectedEntryKeys([]);
      setEntryLessonSelections({});
      if (shouldResetClassroomMode) {
        setClassroomMode('ALL');
      }
      return;
    }

    if (field === 'classroomId') {
      setForm((prev) => ({
        ...prev,
        classroomId: (value ?? null) as number | null,
      }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleToggleTopic = (topicId: number, checked: boolean) => {
    setSelectedEntryKeys((prev) => {
      if (checked) {
        if (prev.includes(topicId.toString())) return prev;
        return [...prev, topicId.toString()];
      }
      return prev.filter((id) => id !== topicId.toString());
    });

    setEntryLessonSelections((prev) => {
      if (checked) {
        return { ...prev, [topicId.toString()]: prev[topicId.toString()] ?? [] };
      }
      const { [topicId.toString()]: _removed, ...rest } = prev;
      return rest;
    });
  };

  const handleToggleLesson = (topicId: number, lessonId: number, checked: boolean) => {
    setEntryLessonSelections((prev) => {
      const current = prev[topicId.toString()] ?? [];
      const next = checked
        ? Array.from(new Set([...current, lessonId]))
        : current.filter((id) => id !== lessonId);
      return { ...prev, [topicId.toString()]: next };
    });
  };

  const handleClassroomModeChange = (mode: ClassroomMode) => {
    setClassroomMode(mode);
    if (mode === 'ALL') {
      setForm((prev) => ({ ...prev, classroomId: null }));
    }
  };

  const activeGrades = useMemo(
    () =>
      grades
        .filter((grade) => {
          const status = grade.status?.toLowerCase();
          if (!status) return true;
          if (status === 'active') return true;
          return status !== 'inactive' && status !== 'deleted';
        })
        .sort((a, b) => (a.gradeLevel || 0) - (b.gradeLevel || 0)),
    [grades],
  );

  const gradeOptions = useMemo(
    () =>
      (activeGrades.length > 0 ? activeGrades : grades).map((grade) => ({
        id: grade.gradeId,
        label:
          grade.gradeName ||
          (grade.gradeLevel ? `Khối ${grade.gradeLevel}` : `Khối ${grade.gradeId}`),
      })),
    [activeGrades, grades],
  );

  const filteredMatrices = useMemo(() => {
    if (!form.assessmentType || !form.gradeId) {
      return [];
    }
    const assessmentKey = form.assessmentType.toUpperCase();
    return matrices.filter((matrix) => {
      const matrixAssessment = (matrix.assessmentType ?? '').toUpperCase();
      const matchesAssessment = matrixAssessment === assessmentKey;
      const matchesGrade = matrix.gradeId === form.gradeId;
      return matchesAssessment && matchesGrade;
    });
  }, [matrices, form.assessmentType, form.gradeId]);

  const matrixOptions = useMemo(() => {
    return filteredMatrices.map((matrix) => ({
      id: matrix.id,
      label:
        matrix.name +
        (matrix.gradeName ? ` • ${matrix.gradeName}` : matrix.gradeId ? ` • Khối ${matrix.gradeId}` : '') +
        (matrix.assessmentType ? ` • ${getAssessmentTypeLabel(matrix.assessmentType)}` : ''),
    }));
  }, [filteredMatrices]);

  const matrixTopics = useMemo<MatrixTopicGroup[]>(() => {
    if (!matrixDetails || matrixDetails.length === 0) {
      return [];
    }

    const detailGroups = new Map<
      number,
      {
        topicId: number;
        topicName: string;
        details: MatrixDetailInfo[];
        lessonsMap: Map<number, TopicLesson>;
      }
    >();

    matrixDetails.forEach((detail) => {
      const detailTopics = detail.topics ?? [];
      detailTopics.forEach((topic) => {
        if (!topic?.topicId) {
          return;
        }

        const existing = detailGroups.get(topic.topicId) ?? {
          topicId: topic.topicId,
          topicName: topic.topicName ?? `Chủ đề ${topic.topicId}`,
          details: [] as MatrixDetailInfo[],
          lessonsMap: new Map<number, TopicLesson>(),
        };

        existing.details.push({
          id: detail.id ?? 0,
          topicId: topic.topicId,
          topicName: topic.topicName ?? `Chủ đề ${topic.topicId}`,
          levelId: detail.levelId ?? null,
          levelName: detail.levelName ?? '—',
          questionTypeId: detail.questionTypeId ?? null,
          questionTypeName: detail.questionTypeName ?? '—',
          skillId: detail.skillId ?? null,
          skillName: detail.skillName ?? '—',
          quantity: detail.quantity ?? 0,
        });

        (topic.lessons ?? []).forEach((lesson) => {
          if (lesson?.lessonId == null) {
            return;
          }
          existing.lessonsMap.set(lesson.lessonId, {
            lessonId: lesson.lessonId,
            lessonName: lesson.lessonName ?? `Bài học ${lesson.lessonId}`,
            lessonOrder: lesson.lessonOrder ?? null,
          });
        });

        detailGroups.set(topic.topicId, existing);
      });
    });

    return Array.from(detailGroups.values()).map((group) => ({
      topicId: group.topicId,
      topicName: group.topicName,
      details: group.details,
      lessons: Array.from(group.lessonsMap.values()),
    }));
  }, [matrixDetails]);


  // Initialize skillSelections from skillGroups when matrixDetails change
  useEffect(() => {
    if (skillGroups.length === 0) {
      setSkillSelections({});
      return;
    }

    setSkillSelections((prev) => {
      const updated: Record<number, SkillBasedSelection> = { ...prev };
      
      skillGroups.forEach((skillGroup) => {
        if (!updated[skillGroup.skillId]) {
          // Initialize new skill selection
          updated[skillGroup.skillId] = {
            skillId: skillGroup.skillId,
            skillName: skillGroup.skillName,
            selectedTopicId: null,
            lessonId: null,
            mode: 'question',
            passageId: null,
            selectedTopics: [],
            selectedQuestions: {},
          };
        } else {
          // Update skillName if it changed
          updated[skillGroup.skillId].skillName = skillGroup.skillName;
        }
      });

      // Remove skills that are no longer in the matrix
      Object.keys(updated).forEach((key) => {
        const skillId = Number(key);
        if (!skillGroups.find(sg => sg.skillId === skillId)) {
          delete updated[skillId];
        }
      });

      return updated;
    });
  }, [skillGroups]);

  const detailSummaryRows = useMemo(
    () =>
      matrixDetails.map((detail) => ({
        id: detail.id,
        skillName: detail.skillName ?? '—',
        levelName: detail.levelName ?? '—',
        questionTypeName: detail.questionTypeName ?? 'Chưa xác định',
        quantity: detail.quantity ?? 0,
        topicNames:
          detail.topics && detail.topics.length > 0
            ? detail.topics.map((topic) => topic.topicName).filter(Boolean).join(', ')
            : 'Chưa gán chủ đề',
      })),
    [matrixDetails],
  );

  const topicSummaryGroups = useMemo(() => {
    const map = new Map<string, typeof detailSummaryRows>();
    detailSummaryRows.forEach((row) => {
      const topicKey = row.topicNames ?? 'Chưa gán chủ đề';
      if (!map.has(topicKey)) {
        map.set(topicKey, []);
      }
      map.get(topicKey)?.push(row);
    });
    return Array.from(map.entries()).map(([topicName, rows]) => ({ topicName, rows }));
  }, [detailSummaryRows]);

  const totalSummaryQuantity = useMemo(
    () => detailSummaryRows.reduce((sum, row) => sum + (row.quantity ?? 0), 0),
    [detailSummaryRows],
  );

  const getQuestionTypeIdByName = useCallback(
    (name?: string | null) => {
      if (!name) return null;
      const normalized = name.trim().toLowerCase();
      const matched =
        questionTypeDetails.find(
          (detail) => detail.name?.toLowerCase() === normalized || detail.displayName?.toLowerCase() === normalized,
        ) ??
        QUESTION_TYPE_DETAILS.find(
          (detail) => detail.name?.toLowerCase() === normalized || detail.displayName?.toLowerCase() === normalized,
        );
      return matched?.id ?? null;
    },
    [questionTypeDetails],
  );

  const getQuestionTypeLabel = useCallback(
    (name?: string | null) => {
      if (!name) return '';
      const normalized = name.trim().toLowerCase();
      const matched =
        questionTypeDetails.find(
          (detail) => detail.name?.toLowerCase() === normalized || detail.displayName?.toLowerCase() === normalized,
        ) ??
        QUESTION_TYPE_DETAILS.find(
          (detail) => detail.name?.toLowerCase() === normalized || detail.displayName?.toLowerCase() === normalized,
        );
      return matched?.displayName ?? matched?.name ?? name;
    },
    [questionTypeDetails],
  );

  const getLevelBadgeClass = useCallback((levelName?: string | null) => {
    const lower = levelName?.toLowerCase() ?? '';
    if (lower.includes('nhận biết')) return 'bg-lime-100 text-lime-700';
    if (lower.includes('thông hiểu')) return 'bg-amber-100 text-amber-700';
    if (lower.includes('vận dụng cao')) return 'bg-red-100 text-red-700';
    if (lower.includes('vận dụng')) return 'bg-orange-100 text-orange-700';
    return 'bg-slate-100 text-slate-700';
  }, []);

  const matchesRequirement = useCallback(
    (
      value: MatrixDetailRow & { remaining: number; assigned: number },
      topicId: number,
      levelId?: number | null,
      match?: { questionTypeId?: number | null; questionTypeName?: string | null },
    ) => {
      if (levelId == null) return false;
      const topicMatch = value.topics?.some((topic) => topic.topicId === topicId);
      const levelMatch = value.levelId === levelId;
      const normalized = match?.questionTypeName?.toLowerCase() ?? '';
      const typeMatch = match?.questionTypeId != null
        ? value.questionTypeId === match.questionTypeId
        : normalized
        ? (value.questionTypeName ?? '').toLowerCase() === normalized
        : true;
      return topicMatch && levelMatch && typeMatch;
    },
    [],
  );

  const hasRemainingRequirement = useCallback(
    (topicId: number, levelId?: number | null, match?: { questionTypeId?: number | null; questionTypeName?: string | null }) => {
      for (const value of matrixRequirements.values()) {
        if (matchesRequirement(value, topicId, levelId, match)) {
          const quantity = value.quantity ?? 0;
          const assigned = value.assigned ?? 0;
          const remaining = value.remaining ?? Math.max(quantity - assigned, 0);
          if (remaining > 0) {
            return true;
          }
        }
      }
      return false;
    },
    [matrixRequirements, matchesRequirement],
  );

  const adjustRequirementCounts = useCallback(
    (
      topicId: number,
      levelId?: number | null,
      match?: { questionTypeId?: number | null; questionTypeName?: string | null },
      delta = 1,
    ) => {
      if (levelId == null) return;
      setMatrixRequirements((prev) => {
        if (!prev) return prev;
        const updated = new Map(prev);
        let matched = false;
        updated.forEach((value, key) => {
          if (matched) return;
          if (matchesRequirement(value, topicId, levelId, match)) {
            const quantity = value.quantity ?? 0;
            const assigned = Math.max(0, Math.min(quantity, (value.assigned ?? 0) + delta));
            const remaining = Math.max(quantity - assigned, 0);
            updated.set(key, {
              ...value,
              assigned,
              remaining,
            });
            matched = true;
          }
        });
        return updated;
      });
    },
    [matchesRequirement],
  );

  const addLessonDraft = useCallback((lessonId: number, draft: QuestionDraft) => {
    setLessonDrafts((prev) => {
      const drafts = prev[lessonId] ?? [];
      return {
        ...prev,
        [lessonId]: [...drafts, draft],
      };
    });
  }, []);

  const matrixRequirementPanel = detailSummaryRows.length === 0
    ? null
    : renderAsPage
    ? (
        <section className="rounded-3xl border border-emerald-100 bg-white/95 p-6 shadow-sm shadow-emerald-100/50 backdrop-blur">
          <div className="flex flex-col gap-4 border-b border-emerald-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h3 className="text-lg font-semibold text-emerald-900">Yêu cầu từ ma trận</h3>
              <p className="mt-1 text-sm text-emerald-600">
                Tóm tắt số lượng câu hỏi theo kỹ năng, mức độ và loại câu hỏi cho từng chủ đề đã cấu hình trong ma trận.
              </p>
            </div>
            <div className="flex flex-col items-start gap-1 text-left sm:items-end sm:text-right">
              <span className="text-xs font-medium uppercase tracking-wide text-emerald-700">Tổng số câu hỏi</span>
              <span className="text-2xl font-semibold text-emerald-900">{totalSummaryQuantity}</span>
            </div>
          </div>

          <div className="mt-5 space-y-6">
            {topicSummaryGroups.map(({ topicName, rows }, topicIndex) => {
              const topicTotal = rows.reduce((sum, row) => sum + (row.quantity ?? 0), 0);
              return (
                <div
                  key={`${topicName}-${topicIndex}`}
                  className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-5 shadow-[0_1px_16px_rgba(16,185,129,0.08)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 pb-3">
                    <div className="max-w-2xl">
                      <span className="text-sm font-semibold text-emerald-900">{topicName}</span>
                      <p className="text-xs text-emerald-600">Tổng số câu: {topicTotal}</p>
                    </div>
                    <span className="inline-flex items-center rounded-full bg-emerald-600/90 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                      {topicTotal} câu
                    </span>
                  </div>

                  <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full table-fixed text-xs">
                      <thead>
                        <tr className="text-[11px] uppercase tracking-wide text-emerald-700/80">
                          <th className="w-36 px-3 py-2 text-left font-semibold">Kỹ năng</th>
                          <th className="w-32 px-3 py-2 text-left font-semibold">Mức độ</th>
                          <th className="w-40 px-3 py-2 text-left font-semibold">Loại câu hỏi</th>
                          <th className="w-20 px-3 py-2 text-right font-semibold">Số câu</th>
                          <th className="w-24 px-3 py-2 text-right font-semibold">Còn thiếu</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-emerald-100/80 text-[11px]">
                        {rows.map((row, index) => {
                          const info = matrixRequirements.get(row.id);
                          const totalRequired = info?.quantity ?? row.quantity ?? 0;
                          const remaining = info?.remaining ?? Math.max(totalRequired - (info?.assigned ?? 0), 0);
                          return (
                            <tr key={row.id ?? `${topicIndex}-${index}`} className="hover:bg-white">
                              <td className="whitespace-normal px-3 py-2 font-medium text-emerald-900">{row.skillName}</td>
                              <td className="px-3 py-2">
                                <span
                                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-semibold ${getLevelBadgeClass(row.levelName)}`}
                                >
                                  {row.levelName}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-emerald-900/90">{row.questionTypeName}</td>
                              <td className="px-3 py-2 text-right font-semibold text-emerald-900">{totalRequired}</td>
                              <td
                                className={`px-3 py-2 text-right font-semibold ${
                                  remaining > 0 ? 'text-rose-600' : 'text-emerald-600'
                                }`}
                              >
                                {remaining}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )
    : (
        <div className="rounded-3xl border border-gray-200 bg-white shadow-lg">
          <div className="flex flex-col gap-1 border-b border-gray-200 px-7 py-5 text-sm">
            <span className="text-lg font-semibold text-gray-900">Yêu cầu từ ma trận</span>
            <span className="text-xs text-gray-500">
              Theo dõi nhanh tổng số câu hỏi theo kỹ năng, mức độ và loại câu hỏi cho từng chủ đề.
            </span>
            <span className="text-xs font-medium text-gray-500">
              Tổng số câu hỏi: <span className="text-gray-900">{totalSummaryQuantity}</span>
            </span>
          </div>
          <div className="max-h-[calc(100vh-6rem)] overflow-y-auto px-6 py-5">
            <div className="space-y-5">
              {topicSummaryGroups.map(({ topicName, rows }, topicIndex) => {
                const topicTotal = rows.reduce((sum, row) => sum + (row.quantity ?? 0), 0);
                return (
                  <div
                    key={`${topicName}-${topicIndex}`}
                    className="rounded-2xl border border-gray-100 bg-gray-50/80 p-5 shadow-inner"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-3">
                      <div>
                        <span className="text-sm font-semibold text-gray-900">{topicName}</span>
                        <p className="text-xs text-gray-500">Tổng số câu: {topicTotal}</p>
                      </div>
                      <span className="rounded-full bg-slate-900/85 px-3 py-1 text-xs font-semibold text-white">
                        {topicTotal} câu
                      </span>
                    </div>

                    <div className="mt-3 overflow-x-auto">
                      <table className="min-w-[540px] table-fixed text-xs">
                        <thead>
                          <tr className="text-[11px] uppercase tracking-wide text-gray-500">
                            <th className="w-36 px-3 py-2 text-left font-semibold">Kỹ năng</th>
                            <th className="w-32 px-3 py-2 text-left font-semibold">Mức độ</th>
                            <th className="w-40 px-3 py-2 text-left font-semibold">Loại câu hỏi</th>
                            <th className="w-20 px-3 py-2 text-right font-semibold">Số câu</th>
                            <th className="w-24 px-3 py-2 text-right font-semibold">Còn thiếu</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 text-[11px]">
                          {rows.map((row, index) => {
                            const info = matrixRequirements.get(row.id);
                            const totalRequired = info?.quantity ?? row.quantity ?? 0;
                            const remaining = info?.remaining ?? Math.max(totalRequired - (info?.assigned ?? 0), 0);
                            return (
                              <tr key={row.id ?? `${topicIndex}-${index}`} className="hover:bg-white/80">
                                <td className="whitespace-normal px-3 py-2 font-medium text-gray-700">
                                  {row.skillName}
                                </td>
                                <td className="px-3 py-2">
                                  <span
                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-semibold ${getLevelBadgeClass(row.levelName)}`}
                                  >
                                    {row.levelName}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-gray-700">{row.questionTypeName}</td>
                                <td className="px-3 py-2 text-right font-semibold text-gray-900">{totalRequired}</td>
                                <td
                                  className={`px-3 py-2 text-right font-semibold ${
                                    remaining > 0 ? 'text-rose-600' : 'text-emerald-600'
                                  }`}
                                >
                                  {remaining}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );

  const filteredClassrooms = useMemo(() => {
    const applicableGradeId = form.gradeId ?? selectedMatrix?.gradeId ?? null;
    if (!applicableGradeId) {
      return classrooms;
    }
    return classrooms.filter(
      (classroom) => classroom.gradeId === null || classroom.gradeId === applicableGradeId,
    );
  }, [classrooms, selectedMatrix, form.gradeId]);

  useEffect(() => {
    if (classroomMode === 'SPECIFIC' && filteredClassrooms.length === 0) {
      setClassroomMode('ALL');
      setForm((prev) => ({ ...prev, classroomId: null }));
    }
  }, [classroomMode, filteredClassrooms]);

  const canSubmit = useMemo(() => {
    const hasClassroomSelection =
      classroomMode === 'ALL' || (classroomMode === 'SPECIFIC' && !!form.classroomId);
    
    // Check if at least one skill has a lesson selected
    const hasSkillSelection = Object.values(skillSelections).some(
      (selection) => selection.lessonId !== null
    );
    
    return (
      form.matrixId > 0 &&
      form.gradeId !== null && form.gradeId !== undefined && form.gradeId > 0 &&
      hasSkillSelection &&
      form.name.trim().length > 0 &&
      (form.durationMinutes ?? 0) > 0 &&
      hasClassroomSelection &&
      scheduleValid
    );
  }, [form, skillSelections, classroomMode, scheduleValid]);

  // Build topicSelectionPayload from skillSelections
  const topicSelectionPayload: ExamTopicSelectionRequest[] = useMemo(() => {
    const payload: ExamTopicSelectionRequest[] = [];
    
    console.log('🔨 Building topicSelectionPayload from skillSelections:', Object.keys(skillSelections).length, 'skills');
    
    Object.values(skillSelections).forEach((selection) => {
      if (!selection.lessonId) {
        console.log('⚠️ Skipping selection without lessonId:', selection.skillId);
        return; // Skip if no lesson selected
      }
      
      // Collect all topics for this skill
      const skillGroup = skillGroups.find(sg => sg.skillId === selection.skillId);
      if (!skillGroup) {
        console.log('⚠️ No skillGroup found for skillId:', selection.skillId);
        return;
      }
      
      // If selectedTopics is empty, use all topics from skillGroup
      const topicsToUse = selection.selectedTopics.length > 0
        ? selection.selectedTopics
        : skillGroup.topics.map(t => t.topicId);
      
      console.log(`📋 Skill ${selection.skillId}: Processing ${topicsToUse.length} topics`);
      
      topicsToUse.forEach((topicId) => {
        // Check if this topic already exists in payload (match by topicId AND skillId AND lessonId)
        let topicEntry = payload.find(p => 
          p.topicId === topicId && 
          p.skillId === selection.skillId && 
          p.lessonId === selection.lessonId
        );
        
        const isNewEntry = !topicEntry;
        if (isNewEntry) {
          topicEntry = {
            topicId,
            lessonId: selection.lessonId,
            skillId: selection.skillId,
            mode: selection.mode,
            passageId: selection.passageId,
            selectedQuestionIds: [],
          };
          payload.push(topicEntry);
        }
        
        // Collect all questionIds from all matrix details and deduplicate using Set
        const questionIdSet = new Set<number>(topicEntry.selectedQuestionIds || []);
        const beforeCount = questionIdSet.size;
        
        Object.entries(selection.selectedQuestions).forEach(([matrixDetailId, questionIds]) => {
          if (questionIds && Array.isArray(questionIds) && questionIds.length > 0) {
            console.log(`  📌 MatrixDetail ${matrixDetailId}: ${questionIds.length} questions`);
            questionIds.forEach((questionId) => {
              if (questionId != null && typeof questionId === 'number') {
                const sizeBefore = questionIdSet.size;
                questionIdSet.add(questionId);
                if (questionIdSet.size === sizeBefore) {
                  console.log(`    ⚠️ DUPLICATE detected: questionId ${questionId}`);
                }
              }
            });
          }
        });
        
        const afterCount = questionIdSet.size;
        // Convert Set back to array (automatically deduplicated)
        topicEntry.selectedQuestionIds = Array.from(questionIdSet);
        
        console.log(`  ✅ Topic ${topicId} (${isNewEntry ? 'NEW' : 'EXISTING'}): ${beforeCount} -> ${afterCount} unique questions`);
      });
    });
    
    console.log('📦 Final payload:', payload.length, 'entries');
    payload.forEach((entry, idx) => {
      console.log(`  Entry ${idx + 1}: Topic ${entry.topicId}, Skill ${entry.skillId}, Lesson ${entry.lessonId}, Questions: ${entry.selectedQuestionIds?.length || 0}`);
    });
    
    return payload;
  }, [skillSelections, skillGroups]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) {
      if (!scheduleValid) {
        setError('Vui lòng kiểm tra lại thời gian mở/đóng đề thi.');
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: ExamRequest = {
        ...form,
        gradeId: form.gradeId ?? selectedMatrix?.gradeId ?? null,
        classroomId: classroomMode === 'SPECIFIC' ? form.classroomId : null,
        assessmentType: form.assessmentType ?? null,
        // topicSelections chỉ dùng khi tạo mới, không cần khi update
        topicSelections: isEditMode ? undefined : topicSelectionPayload,
        password: form.password && form.password.trim().length > 0 ? form.password.trim() : null,
        alwaysOpen: form.alwaysOpen ?? null,
        startTime: form.alwaysOpen ? null : form.startTime ?? null,
        endTime: form.alwaysOpen ? null : form.endTime ?? null,
        allowReviewAnswers: Boolean(form.allowReviewAnswers),
        allowInstantResult: Boolean(form.allowInstantResult),
        showScoreDuringExam: Boolean(form.showScoreDuringExam),
        maxAttempts: form.maxAttempts && form.maxAttempts > 0 ? form.maxAttempts : null,
      };
      if (isEditMode && examId) {
        await examService.update(examId, payload);
      } else {
      await examService.createFromMatrix(payload);
      }
      onCreated();
      onClose();
    } catch (err) {
      console.error(isEditMode ? 'Không thể cập nhật đề thi:' : 'Không thể tạo đề thi:', err);
      const message = err instanceof Error 
        ? err.message 
        : isEditMode 
          ? 'Không thể cập nhật đề thi' 
          : 'Không thể tạo đề thi từ ma trận';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const headerElement = renderAsPage ? (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 via-emerald-400 to-sky-500 px-8 py-8 text-white shadow-xl">
      <div className="pointer-events-none absolute inset-0 opacity-30 mix-blend-overlay">
        <div className="absolute -top-16 right-6 h-48 w-48 rounded-full bg-white/20 blur-2xl" />
        <div className="absolute bottom-0 left-10 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
      </div>
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-3xl">
          <h2 className="text-3xl font-semibold leading-tight">
            {isEditMode ? 'Chỉnh sửa đề thi' : 'Tạo đề thi từ ma trận'}
          </h2>
          <p className="mt-2 text-sm text-emerald-50/80">
            {isEditMode
              ? 'Cập nhật thông tin và cấu hình của đề thi hiện tại.'
              : 'Thiết kế đề thi theo đúng cấu hình ma trận, chọn chủ đề - bài học và bổ sung câu hỏi trực tiếp trong cùng một màn hình.'}
          </p>
        </div>
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center rounded-full border border-white/70 bg-white/10 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-white/20 hover:text-white"
          >
            Quay lại quản lý đề thi
          </button>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/15 px-4 py-3 text-sm shadow-inner">
              <span className="text-xs uppercase tracking-wide text-emerald-100/80">Ma trận nguồn</span>
              <p className="mt-1 font-semibold text-white">
                {selectedMatrix ? selectedMatrix.name : 'Chưa chọn ma trận'}
              </p>
            </div>
            <div className="rounded-2xl bg-white/15 px-4 py-3 text-sm shadow-inner">
              <span className="text-xs uppercase tracking-wide text-emerald-100/80">Khối lớp</span>
              <p className="mt-1 font-semibold text-white">
                {form.gradeId
                  ? gradeOptions.find((grade) => grade.id === form.gradeId)?.label ?? 'Đã chọn'
                  : selectedMatrix?.gradeName ?? 'Chưa chọn khối lớp'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  ) : (
    <div className="flex items-start justify-between border-b border-gray-200 px-6 py-4">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">
          {isEditMode ? 'Chỉnh sửa đề thi' : 'Tạo đề thi từ ma trận'}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {isEditMode
            ? 'Cập nhật thông tin và cấu hình của đề thi.'
            : 'Chọn loại đánh giá, ma trận và phạm vi chủ đề/bài học để hệ thống tạo khung đề thi phù hợp.'}
        </p>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="ml-4 rounded-full border border-gray-200 px-2 text-lg leading-none text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
      >
        ×
      </button>
    </div>
  );

  const formElement = (
    <form
      onSubmit={handleSubmit}
      className={`${renderAsPage ? 'flex flex-col gap-8' : 'flex h-full flex-col'}`}
    >
      {headerElement}

      <div
        className={
          renderAsPage
            ? 'flex-1 space-y-8 px-0'
            : 'flex-1 space-y-5 overflow-y-auto px-6 py-5'
        }
      >
        {error && (
          <div
            className={`rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 ${renderAsPage ? 'mx-0' : ''}`}
          >
            {error}
          </div>
        )}

        <div
          id="section-basic"
          className={`${
            renderAsPage
              ? 'space-y-6 rounded-3xl border border-gray-200 bg-white/95 px-6 py-6 shadow-sm backdrop-blur scroll-mt-24'
              : 'space-y-4'
          }`}
        >
          {renderAsPage && (
            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-xl font-semibold text-gray-900">📋 Thông tin cơ bản</h3>
              <p className="mt-1 text-sm text-gray-600">Cấu hình ma trận, khối lớp và thông tin đề thi</p>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Loại đánh giá <span className="text-red-500">*</span>
              </label>
              <select
                value={form.assessmentType ?? ''}
                onChange={(event) => handleChange('assessmentType', event.target.value as ExamRequest['assessmentType'])}
                disabled={isEditMode}
                className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 disabled:bg-gray-100"
              >
                <option value="">Chọn loại đánh giá</option>
                {ASSESSMENT_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Khối lớp <span className="text-red-500">*</span>
              </label>
              <select
                value={form.gradeId ?? ''}
                onChange={(event) =>
                  handleChange('gradeId', event.target.value === '' ? null : Number(event.target.value))
                }
                disabled={isEditMode || isLoadingList || gradeOptions.length === 0}
                className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 disabled:bg-gray-100"
              >
                <option value="">
                  {isLoadingList
                    ? 'Đang tải danh sách khối...'
                    : gradeOptions.length === 0
                    ? 'Chưa có khối lớp khả dụng'
                    : 'Chọn khối lớp'}
                </option>
                {gradeOptions.map((grade) => (
                  <option key={grade.id} value={grade.id}>
                    {grade.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Ma trận nguồn <span className="text-red-500">*</span>
              </label>
              <select
                value={form.matrixId ? String(form.matrixId) : ''}
                onChange={(event) => handleChange('matrixId', Number(event.target.value))}
                disabled={
                  isEditMode ||
                  isLoadingList ||
                  !form.assessmentType ||
                  !form.gradeId ||
                  matrixOptions.length === 0
                }
                className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 disabled:bg-gray-100"
              >
                <option value="">
                  {isLoadingList
                    ? 'Đang tải ma trận...'
                    : !form.assessmentType
                    ? 'Hãy chọn loại đánh giá trước'
                    : !form.gradeId
                    ? 'Hãy chọn khối lớp trước'
                    : matrixOptions.length === 0
                    ? 'Không tìm thấy ma trận phù hợp'
                    : 'Chọn ma trận'}
                </option>
                {matrixOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
              {form.assessmentType && form.gradeId && !isLoadingList && matrixOptions.length === 0 && (
                <p className="mt-1 text-xs text-orange-500">
                  Không tìm thấy ma trận nào cho tổ hợp loại đánh giá và khối lớp đã chọn. Vui lòng kiểm tra lại cấu hình ma trận.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
            <p>
              Tên đề thi sẽ tự động lấy theo ma trận đã chọn. Bạn có thể điều chỉnh lại sau trong giao diện chi tiết nếu cần.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Phạm vi lớp học
              </label>
              <div className="mt-2 flex flex-wrap gap-3">
                <label className={`flex items-center gap-2 rounded-full border px-3 py-1 text-sm ${
                  classroomMode === 'ALL'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-emerald-200'
                }`}
                >
                  <input
                    type="radio"
                    name="classroom-mode"
                    value="ALL"
                    checked={classroomMode === 'ALL'}
                    onChange={() => handleClassroomModeChange('ALL')}
                    className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  Áp dụng cho toàn khối
                </label>
                <label className={`flex items-center gap-2 rounded-full border px-3 py-1 text-sm ${
                  classroomMode === 'SPECIFIC'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-emerald-200'
                } ${(!form.gradeId || filteredClassrooms.length === 0) ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <input
                    type="radio"
                    name="classroom-mode"
                    value="SPECIFIC"
                    checked={classroomMode === 'SPECIFIC'}
                    onChange={() => handleClassroomModeChange('SPECIFIC')}
                    disabled={!form.gradeId || filteredClassrooms.length === 0}
                    className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  Chọn lớp cụ thể
                </label>
              </div>
              {classroomMode === 'SPECIFIC' && filteredClassrooms.length === 0 && (
                <p className="mt-2 text-xs text-orange-500">
                  Chưa có lớp cụ thể cho khối này. Bạn có thể tạo lớp hoặc áp dụng đề cho toàn khối.
                </p>
              )}
              {classroomMode === 'SPECIFIC' && filteredClassrooms.length > 0 && (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {filteredClassrooms.map((classroom) => (
                    <label
                      key={classroom.id}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                        form.classroomId === classroom.id
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-emerald-200 hover:bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="classroom-selection"
                        value={classroom.id}
                        checked={form.classroomId === classroom.id}
                        onChange={(event) => handleChange('classroomId', Number(event.target.value) as ExamRequest['classroomId'])}
                        className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="flex-1">
                        {classroom.name}
                        {classroom.gradeName ? ` • ${classroom.gradeName}` : ''}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Thời lượng làm bài (phút) <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  value={form.durationMinutes ?? ''}
                  onChange={(event) => handleChange('durationMinutes', Number(event.target.value))}
                  min={1}
                  placeholder="Ví dụ: 45"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Tên đề thi
                </label>
                <Input
                  value={form.name}
                  onChange={(event) => handleChange('name', event.target.value as ExamRequest['name'])}
                  placeholder="Đề thi kiểm tra ..."
                />
              </div>
            </div>

            <div 
              id="section-settings"
              className={`space-y-4 rounded-2xl border border-gray-200 bg-white px-4 py-4 shadow-sm ${
                renderAsPage ? 'scroll-mt-24' : ''
              }`}
            >
              {renderAsPage && (
                <div className="border-b border-gray-200 pb-3 mb-4">
                  <h4 className="text-lg font-semibold text-gray-900">⚙️ Cài đặt truy cập &amp; tuỳ chọn</h4>
                  <p className="mt-1 text-sm text-gray-600">
                    Tuỳ chỉnh mật khẩu, thời gian mở đề và các lựa chọn hiển thị kết quả.
                  </p>
                </div>
              )}
              {!renderAsPage && (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">Thiết lập truy cập &amp; tuỳ chọn</h4>
                  <p className="text-xs text-gray-500">
                      Tuỳ chỉnh mật khẩu, thời gian mở đề và các lựa chọn hiển thị kết quả.
                  </p>
                </div>
              </div>
              )}

              <div className="grid gap-4 lg:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Mật khẩu truy cập (tuỳ chọn)
                  </label>
                  <div className="relative mt-1">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={form.password ?? ''}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          password: event.target.value,
                        }))
                      }
                      placeholder="Để trống nếu không yêu cầu mật khẩu"
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 pr-10 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 transition hover:text-gray-600"
                      aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                    >
                      {showPassword ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M3 3l18 18M9.88 9.88a3 3 0 104.24 4.24M6.1 6.1A10.451 10.451 0 001.5 12c1.8 4.5 6 7.5 10.5 7.5 1.82 0 3.54-.44 5.05-1.23m2.27-1.59C20.88 15.71 22.5 13.99 23.5 12c-1.8-4.5-6-7.5-10.5-7.5-1.4 0-2.76.24-4 .68"
                          />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
                <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-3">
                  <label className="flex items-start gap-3 text-sm font-medium text-gray-700">
                    <input
                      type="checkbox"
                      checked={form.alwaysOpen ?? true}
                      onChange={(event) => {
                        const checked = event.target.checked;
                        setForm((prev) => ({
                          ...prev,
                          alwaysOpen: checked,
                          startTime: checked ? null : prev.startTime,
                          endTime: checked ? null : prev.endTime,
                        }));
                      }}
                      className="mt-1 h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-sm text-gray-700">
                      Mở đề xuyên suốt
                      <span className="block text-xs font-normal text-gray-500">
                        Bỏ chọn nếu muốn áp dụng khung giờ cụ thể bên dưới.
                      </span>
                    </span>
                  </label>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Thời gian bắt đầu</label>
                  <input
                    type="datetime-local"
                    value={form.startTime ?? ''}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        startTime: event.target.value ? event.target.value : null,
                      }))
                    }
                    disabled={form.alwaysOpen ?? true}
                    className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 disabled:bg-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Thời gian kết thúc</label>
                  <input
                    type="datetime-local"
                    value={form.endTime ?? ''}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        endTime: event.target.value ? event.target.value : null,
                      }))
                    }
                    disabled={form.alwaysOpen ?? true}
                    className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 disabled:bg-gray-100"
                  />
                </div>
              </div>
              {form.alwaysOpen === false && !scheduleValid && (
                <p className="text-xs font-medium text-red-500">
                  Thời gian bắt đầu phải nhỏ hơn hoặc bằng thời gian kết thúc. Vui lòng kiểm tra lại.
                </p>
              )}

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 shadow-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(form.allowReviewAnswers)}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        allowReviewAnswers: event.target.checked,
                      }))
                    }
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>
                    Cho phép xem đáp án
                    <span className="block text-xs font-normal text-gray-500">
                      Thí sinh có thể xem lại đáp án đúng sau khi nộp bài.
                    </span>
                  </span>
                </label>
                <label className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 shadow-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(form.allowInstantResult)}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        allowInstantResult: event.target.checked,
                      }))
                    }
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>
                    Cho phép xem điểm ngay
                    <span className="block text-xs font-normal text-gray-500">
                      Hiển thị điểm tổng kết ngay sau khi thí sinh hoàn thành bài thi.
                    </span>
                  </span>
                </label>
                <label className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 shadow-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(form.showScoreDuringExam)}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        showScoreDuringExam: event.target.checked,
                      }))
                    }
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>
                    Hiển thị điểm trong quá trình làm bài
                    <span className="block text-xs font-normal text-gray-500">
                      Thí sinh có thể xem điểm của từng câu hỏi ngay sau khi trả lời.
                    </span>
                  </span>
                </label>
              </div>
            </div>

            {/* Max Attempts */}
            <div className="space-y-4 rounded-2xl border border-gray-200 bg-white px-4 py-4 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">Giới hạn số lần làm bài</h4>
                  <p className="text-xs text-gray-500">
                    Thiết lập số lần làm bài tối đa cho mỗi học sinh. Để trống để không giới hạn.
                  </p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Số lần làm bài tối đa
                </label>
                <Input
                  type="number"
                  min={1}
                  value={form.maxAttempts || ''}
                  onChange={(event) => {
                    const value = event.target.value;
                    setForm((prev) => ({
                      ...prev,
                      maxAttempts: value === '' ? null : parseInt(value, 10) || null,
                    }));
                  }}
                  placeholder="Không giới hạn"
                  className="mt-1"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Để trống hoặc nhập 0 để cho phép làm bài không giới hạn số lần
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          id="section-questions"
          className={`${
            renderAsPage
              ? 'space-y-5 rounded-3xl border border-gray-200 bg-white/95 px-6 py-6 shadow-sm backdrop-blur scroll-mt-24'
              : ''
          }`}
        >
          {renderAsPage && (
            <div className="border-b border-gray-200 pb-4 mb-6">
              <h3 className="text-xl font-semibold text-gray-900">❓ Câu hỏi và bài học</h3>
              <p className="mt-1 text-sm text-gray-600">Chọn bài học và thêm câu hỏi cho từng kỹ năng</p>
            </div>
          )}
          {!renderAsPage && (
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-800">Chủ đề và bài học áp dụng</h3>
            {selectedMatrix && (
              <span className="text-xs text-gray-500">
                {getAssessmentTypeLabel(selectedMatrix.assessmentType ?? form.assessmentType ?? '')} • Tổng câu hỏi: {selectedMatrix.totalQuestions ?? 0}
              </span>
            )}
          </div>
          )}

          {isLoadingMatrixDetails ? (
            <div className="rounded-lg border border-dashed border-gray-300 bg-white px-4 py-6 text-center text-sm text-gray-500">
              Đang tải chi tiết ma trận...
            </div>
          ) : !selectedMatrix ? (
            <div className="rounded-lg border border-dashed border-gray-300 bg-white px-4 py-6 text-center text-sm text-gray-500">
              Hãy chọn ma trận để cấu hình phạm vi chủ đề và bài học.
            </div>
          ) : matrixTopics.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-300 bg-white px-4 py-6 text-center text-sm text-orange-500">
              Ma trận này chưa được gán chủ đề. Vui lòng cập nhật ma trận trước khi tạo đề thi.
            </div>
          ) : skillGroups.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-300 bg-white px-4 py-6 text-center text-sm text-orange-500">
              Ma trận này chưa có kỹ năng nào được cấu hình. Vui lòng cập nhật ma trận trước khi tạo đề thi.
            </div>
          ) : (
            <div className="space-y-6">
              {matrixDetails.length > 0 && matrixRequirementPanel}

              {/* Skill-based selection UI */}
              {skillGroups.map((skillGroup) => {
                const selection = skillSelections[skillGroup.skillId];
                if (!selection) return null;

                // Get unique topics for this skill
                const uniqueTopics = Array.from(
                  new Map(skillGroup.topics.map((topic) => [topic.topicId, topic])).values()
                );

                // Get lessons from selected topic only
                const selectedTopic = selection.selectedTopicId
                  ? skillGroup.topics.find(t => t.topicId === selection.selectedTopicId)
                  : null;
                const availableLessons = selectedTopic ? selectedTopic.lessons : [];

                return (
                  <div
                    key={skillGroup.skillId}
                    className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
                  >
                    <h4 className="mb-4 text-base font-semibold text-gray-900">
                      Kỹ năng: {skillGroup.skillName}
                    </h4>

                    {/* Topic Selection (Single Select) */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Chọn chủ đề <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={selection.selectedTopicId ?? ''}
                        onChange={(e) => {
                          const topicId = e.target.value ? Number(e.target.value) : null;
                          handleSkillTopicChange(skillGroup.skillId, topicId);
                        }}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                      >
                        <option value="">-- Chọn chủ đề --</option>
                        {uniqueTopics.map((topic) => (
                          <option key={topic.topicId} value={topic.topicId}>
                            {topic.topicName}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Lesson Selection (Single Select) - Only show if topic is selected */}
                    {selection.selectedTopicId && (
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Chọn bài học
                        </label>
                        <select
                          value={selection.lessonId ?? ''}
                          onChange={(e) => {
                            const lessonId = e.target.value ? Number(e.target.value) : null;
                            handleSkillLessonChange(skillGroup.skillId, lessonId);
                          }}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                          disabled={!selection.selectedTopicId}
                        >
                          <option value="">-- Chọn bài học --</option>
                          {availableLessons.map((lesson) => (
                            <option key={lesson.lessonId} value={lesson.lessonId}>
                              {lesson.lessonName}
                              {lesson.lessonOrder ? ` (Tiết ${lesson.lessonOrder})` : ''}
                            </option>
                          ))}
                        </select>
                        {availableLessons.length === 0 && (
                          <p className="mt-1 text-xs text-gray-500">
                            Chủ đề này chưa có bài học nào
                          </p>
                        )}
                      </div>
                    )}

                    {/* Mode Selection (Question or Passage) */}
                    {selection.lessonId && (
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Chọn cách thêm câu hỏi
                        </label>
                        <div className="flex gap-4">
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`skill-mode-${skillGroup.skillId}`}
                              value="question"
                              checked={selection.mode === 'question'}
                              onChange={() => handleSkillModeChange(skillGroup.skillId, 'question')}
                              className="h-4 w-4 text-primary-600 focus:ring-primary-500"
                            />
                            <span className="text-sm text-gray-700">Thêm câu hỏi riêng biệt</span>
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`skill-mode-${skillGroup.skillId}`}
                              value="passage"
                              checked={selection.mode === 'passage'}
                              onChange={() => handleSkillModeChange(skillGroup.skillId, 'passage')}
                              className="h-4 w-4 text-primary-600 focus:ring-primary-500"
                            />
                            <span className="text-sm text-gray-700">Thêm bài đọc</span>
                          </label>
                        </div>
                      </div>
                    )}

                    {/* Passage Selection */}
                    {selection.lessonId && selection.mode === 'passage' && (
                      <div className="mb-4 space-y-3">
                        <label className="block text-sm font-medium text-gray-700">
                          Chọn bài đọc
                        </label>
                        {isLoadingPassages[skillGroup.skillId] ? (
                          <div className="text-sm text-gray-500">Đang tải bài đọc...</div>
                        ) : (availablePassages[skillGroup.skillId] || []).length === 0 ? (
                          <div className="rounded-lg border border-dashed border-orange-300 bg-orange-50 px-4 py-3 text-sm text-orange-600">
                            Không có bài đọc nào cho bài học này.
                          </div>
                        ) : (
                          <>
                            <select
                              value={selection.passageId ?? ''}
                              onChange={(e) => {
                                const passageId = e.target.value ? Number(e.target.value) : null;
                                handleSkillPassageChange(skillGroup.skillId, passageId);
                              }}
                              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                            >
                              <option value="">-- Chọn bài đọc --</option>
                              {(availablePassages[skillGroup.skillId] || []).map((passage) => (
                                <option key={passage.id} value={passage.id}>
                                  {passage.title}
                                </option>
                              ))}
                            </select>
                          </>
                        )}
                      </div>
                    )}

                    {/* Passage Questions Table */}
                    {selection.lessonId && selection.mode === 'passage' && selection.passageId && (() => {
                      const passageKey = `${skillGroup.skillId}-${selection.passageId}`;
                      const questions = passageQuestions[passageKey] || [];
                      const isLoading = isLoadingPassageQuestions[passageKey] || false;
                      const selectedPassage = (availablePassages[skillGroup.skillId] || []).find(p => p.id === selection.passageId);
                      
                      // Get all selected question IDs across all details
                      const allSelectedQuestionIds = new Set<number>();
                      Object.values(selection.selectedQuestions).forEach((ids) => {
                        ids.forEach((id) => allSelectedQuestionIds.add(id));
                      });
                      
                      return (
                        <div className="mb-6 mt-4">
                          <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
                              <div className="flex items-center justify-between">
                                <h5 className="text-sm font-semibold text-gray-900">
                                  Danh sách câu hỏi của bài đọc
                                </h5>
                                <span className="text-xs text-gray-500">
                                  {selectedPassage?.title ?? '—'}
                                </span>
                              </div>
                            </div>
                            
                            {isLoading ? (
                              <div className="px-4 py-8 text-center text-sm text-gray-500">
                                Đang tải danh sách câu hỏi...
                              </div>
                            ) : questions.length === 0 ? (
                              <div className="px-4 py-8 text-center text-sm text-gray-500">
                                Chưa có câu hỏi nào cho bài đọc này.
                              </div>
                            ) : (
                              <div className="overflow-x-auto">
                                <table className="w-full">
                                  <thead className="bg-gray-50">
                                    <tr>
                                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        ID
                                      </th>
                                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Nội dung
                                      </th>
                                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Mức độ
                                      </th>
                                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Loại câu hỏi
                                      </th>
                                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Trạng thái
                                      </th>
                                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Đã chọn
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-200 bg-white">
                                    {questions.map((question) => {
                                      const isSelected = allSelectedQuestionIds.has(question.questionId);
                                      const levelName = questionLevels.find(l => l.id === question.levelId)?.name ?? '—';
                                      const questionTypeDetail = questionTypeDetails.find(t => t.name === question.questionType);
                                      const questionTypeDisplayName = questionTypeDetail?.displayName ?? question.questionType ?? '—';
                                      
                                      return (
                                        <tr key={question.questionId} className={isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}>
                                          <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-900">
                                            #{question.questionId}
                                          </td>
                                          <td className="px-4 py-3 text-sm text-gray-900">
                                            <div className="max-w-md truncate" title={question.questionText}>
                                              {question.questionText || '—'}
                                            </div>
                                          </td>
                                          <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                                            <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                                              {levelName}
                                            </span>
                                          </td>
                                          <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                                            <span className="inline-flex items-center rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-700">
                                              {questionTypeDisplayName}
                                            </span>
                                          </td>
                                          <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                              question.status === 'APPROVED' 
                                                ? 'bg-green-100 text-green-700' 
                                                : question.status === 'PENDING_APPROVAL'
                                                ? 'bg-yellow-100 text-yellow-700'
                                                : 'bg-gray-100 text-gray-700'
                                            }`}>
                                              {question.status === 'APPROVED' ? 'Đã duyệt' : 
                                               question.status === 'PENDING_APPROVAL' ? 'Chờ duyệt' : 
                                               question.status ?? '—'}
                                            </span>
                                          </td>
                                          <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                                            {isSelected ? (
                                              <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                                                ✓ Đã chọn
                                              </span>
                                            ) : (
                                              <span className="text-xs text-gray-400">Chưa chọn</span>
                                            )}
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            )}
                            
                            {questions.length > 0 && (
                              <div className="border-t border-gray-200 bg-gray-50 px-4 py-2 text-xs text-gray-600">
                                Tổng cộng: <span className="font-semibold">{questions.length}</span> câu hỏi
                                {allSelectedQuestionIds.size > 0 && (
                                  <span className="ml-4">
                                    Đã chọn: <span className="font-semibold text-emerald-600">{allSelectedQuestionIds.size}</span> câu hỏi
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    {/* Passage Requirements by Matrix Details */}
                    {selection.lessonId && selection.mode === 'passage' && selection.passageId && (
                      <div className="space-y-4 mt-4">
                        <div className="flex items-center justify-between">
                          <h5 className="text-sm font-semibold text-gray-800">Yêu cầu câu hỏi theo ma trận</h5>
                          <span className="text-xs text-gray-500">
                            Bài đọc: {(availablePassages[skillGroup.skillId] || []).find(p => p.id === selection.passageId)?.title ?? '—'}
                          </span>
                        </div>
                        {skillGroup.details.map((detail) => {
                          const selectedQuestionIds = selection.selectedQuestions[detail.id] || [];
                          const requiredQuantity = detail.quantity ?? 0;
                          const selectedCount = selectedQuestionIds.length;
                          const remainingRequired = Math.max(0, requiredQuantity - selectedCount);
                          const isFulfilled = selectedCount >= requiredQuantity;

                          // Find lesson name
                          const selectedTopic = selection.selectedTopicId
                            ? skillGroup.topics.find(t => t.topicId === selection.selectedTopicId)
                            : null;
                          const selectedLesson = selectedTopic?.lessons.find(l => l.lessonId === selection.lessonId);
                          const lessonName = selectedLesson?.lessonName ?? 'Bài học';
                          const questionTypeName = detail.questionTypeName ?? null;
                          const questionTypeId = detail.questionTypeId;

                          return (
                            <div key={detail.id} className="rounded-xl border-2 border-gray-200 bg-white p-4 shadow-sm">
                              <div className="mb-3 flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="text-sm font-semibold text-gray-900">
                                      Cần thêm: {requiredQuantity} câu hỏi
                                    </span>
                                    {isFulfilled ? (
                                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                                        Đã đủ
                                      </span>
                                    ) : (
                                      <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">
                                        Còn thiếu {remainingRequired}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap gap-2 mt-2">
                                    <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                                      Mức độ: {detail.levelName}
                                    </span>
                                    <span className="inline-flex items-center rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-700">
                                      Loại: {detail.questionTypeName}
                                    </span>
                                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                                      Đã chọn: {selectedCount}/{requiredQuantity}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-3">
                                <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                    onClick={() => handleFillQuestionsFromPassageForDetail(
                                      skillGroup.skillId,
                                      selection.passageId!,
                                      detail.id,
                                      detail.levelId,
                                      detail.questionTypeId,
                                      requiredQuantity
                                    )}
                                    disabled={isFulfilled}
                                    className="flex items-center gap-2"
                                  >
                                    <Plus className="h-4 w-4" />
                                    Fill câu hỏi có sẵn
                              </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => {
                                      handleOpenCreateQuestionForPassage(
                                        skillGroup.skillId,
                                        skillGroup.skillName,
                                        selection.lessonId!,
                                        lessonName,
                                        selection.passageId!,
                                        detail.levelId,
                                        detail.levelName,
                                        questionTypeName,
                                        questionTypeId,
                                        detail.id,
                                      );
                                    }}
                                    className="flex items-center gap-2"
                                  >
                                    <Plus className="h-4 w-4" />
                                    Tạo câu hỏi mới
                                  </Button>
                                </div>
                                {selectedCount > 0 && (
                                  <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
                                    Đã chọn {selectedCount} câu hỏi cho yêu cầu này
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Question Selection by Matrix Requirements */}
                    {selection.lessonId && selection.mode === 'question' && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h5 className="text-sm font-semibold text-gray-800">Yêu cầu câu hỏi cần thêm vào</h5>
                          <span className="text-xs text-gray-500">
                            Bài học: {(() => {
                              const selectedTopic = selection.selectedTopicId
                                ? skillGroup.topics.find(t => t.topicId === selection.selectedTopicId)
                                : null;
                              return selectedTopic?.lessons.find(l => l.lessonId === selection.lessonId)?.lessonName ?? '—';
                            })()}
                          </span>
                        </div>
                        {skillGroup.details.map((detail) => {
                          const questionsForRequirement = availableQuestions[detail.id] || [];
                          const selectedQuestionIds = selection.selectedQuestions[detail.id] || [];
                          const requiredQuantity = detail.quantity ?? 0;
                          const selectedCount = selectedQuestionIds.length;
                          const remainingRequired = Math.max(0, requiredQuantity - selectedCount);
                          const isFulfilled = selectedCount >= requiredQuantity;

                          // Use Set for faster lookup (O(1) instead of O(n))
                          const selectedSet = new Set(selectedQuestionIds);

                          // Find lesson name
                          const selectedTopic = selection.selectedTopicId
                            ? skillGroup.topics.find(t => t.topicId === selection.selectedTopicId)
                            : null;
                          const selectedLesson = selectedTopic?.lessons.find(l => l.lessonId === selection.lessonId);
                          const lessonName = selectedLesson?.lessonName ?? 'Bài học';

                          return (
                            <div key={detail.id} className="rounded-xl border-2 border-gray-200 bg-white p-4 shadow-sm">
                              <div className="mb-3 flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="text-sm font-semibold text-gray-900">
                                      Cần thêm: {requiredQuantity} câu hỏi
                                </span>
                                    {isFulfilled ? (
                                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                                        Đã đủ
                                      </span>
                                    ) : (
                                      <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">
                                        Còn thiếu {remainingRequired}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap gap-2 mt-2">
                                    <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                                      Mức độ: {detail.levelName}
                                    </span>
                                    <span className="inline-flex items-center rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-700">
                                      Loại: {detail.questionTypeName}
                                    </span>
                                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                                      Đã chọn: {selectedCount}/{requiredQuantity}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              {isLoadingQuestions[detail.id] ? (
                                <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-6 text-center text-sm text-blue-700">
                                  Đang tải câu hỏi từ ngân hàng...
                                </div>
                              ) : questionsForRequirement.length === 0 ? (
                                <div className="space-y-3">
                                  <div className="rounded-lg border border-dashed border-orange-300 bg-orange-50 px-4 py-4 text-center">
                                    <p className="text-sm font-medium text-orange-800 mb-2">
                                      Ngân hàng chưa có câu hỏi phù hợp
                                    </p>
                                    <p className="text-xs text-orange-600 mb-3">
                                      Yêu cầu: {detail.levelName} - {detail.questionTypeName} cho bài học "{lessonName}"
                                    </p>
                                    <Button
                                      type="button"
                                      size="sm"
                                      onClick={() => {
                                        const questionTypeName = detail.questionTypeName ?? null;
                                        const questionTypeId = detail.questionTypeId;
                                        handleOpenCreateQuestionFromSkill(
                                          skillGroup.skillId,
                                          skillGroup.skillName,
                                          selection.lessonId!,
                                          lessonName,
                                          detail.levelId,
                                          detail.levelName,
                                          questionTypeName,
                                          questionTypeId,
                                          detail.id,
                                        );
                                      }}
                                      className="flex items-center gap-2"
                                    >
                                      <Plus className="h-4 w-4" />
                                      Tạo câu hỏi mới
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between">
                                    <label className="block text-sm font-medium text-gray-700">
                                      Chọn từ ngân hàng câu hỏi ({selectedCount}/{requiredQuantity})
                                  </label>
                                    {!isFulfilled && (
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                          const questionTypeName = detail.questionTypeName ?? null;
                                          const questionTypeId = detail.questionTypeId;
                                          handleOpenCreateQuestionFromSkill(
                                            skillGroup.skillId,
                                            skillGroup.skillName,
                                            selection.lessonId!,
                                            lessonName,
                                            detail.levelId,
                                            detail.levelName,
                                            questionTypeName,
                                            questionTypeId,
                                            detail.id,
                                          );
                                        }}
                                        className="flex items-center gap-1.5"
                                      >
                                        <Plus className="h-3.5 w-3.5" />
                                        Tạo mới
                                      </Button>
                                    )}
                                  </div>
                                  <div className="max-h-64 overflow-y-auto rounded-lg border border-gray-200 bg-white p-2">
                                    {questionsForRequirement.map((q) => {
                                      const isSelected = selectedSet.has(q.questionId);
                                      const isDisabled = !isSelected && selectedQuestionIds.length >= requiredQuantity;
                                      
                                      // Memoize className to avoid recalculation
                                      const containerClass = isSelected
                                        ? 'border-primary-500 bg-primary-50'
                                        : isDisabled
                                        ? 'border-gray-200 bg-gray-50 opacity-50'
                                        : 'border-gray-200 bg-white hover:border-primary-300 hover:bg-primary-50/30';
                                      
                                      return (
                                        <div
                                          key={q.questionId}
                                          className={`flex items-start gap-3 rounded-lg border p-3 mb-2 transition-colors ${containerClass}`}
                                        >
                                          <label 
                                            className="flex items-start gap-3 flex-1 cursor-pointer min-w-0"
                                            onClick={(e) => e.stopPropagation()}
                                          >
                                            <input
                                              type="checkbox"
                                              checked={isSelected}
                                              disabled={isDisabled}
                                              onChange={(e) => {
                                                e.stopPropagation();
                                                const checked = e.target.checked;
                                                handleQuestionSelection(skillGroup.skillId, detail.id, (prev) => {
                                                  if (checked) {
                                                    return [...prev, q.questionId].slice(0, requiredQuantity);
                                                  } else {
                                                    return prev.filter((id) => id !== q.questionId);
                                                  }
                                                });
                                              }}
                                              className="mt-1 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 flex-shrink-0"
                                            />
                                            <div className="flex-1 min-w-0">
                                              <p className="text-sm text-gray-900">
                                                {q.questionText}
                                              </p>
                                            </div>
                                          </label>
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.preventDefault();
                                              e.stopPropagation();
                                              handleViewQuestionDetail(q.questionId);
                                            }}
                                            className="flex-shrink-0 p-1 text-gray-500 hover:text-primary-600 transition-colors rounded hover:bg-gray-100"
                                            title="Xem chi tiết câu hỏi"
                                          >
                                            <Eye className="h-4 w-4" />
                                          </button>
                                        </div>
                                      );
                                    })}
                                  </div>
                                  <p className="mt-2 text-xs text-gray-500">
                                    Tối đa {requiredQuantity} câu. {isFulfilled && (
                                      <span className="text-green-600 font-medium">Đã chọn đủ số lượng yêu cầu.</span>
                                    )}
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div
          className={`${
            renderAsPage
              ? 'rounded-3xl border border-emerald-100 bg-emerald-50/40 px-6 py-5 shadow-sm'
              : 'rounded-lg border border-gray-200 bg-white p-4'
          }`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-700">
              Nếu chưa có câu hỏi phù hợp, giáo viên có thể tạo mới và gán trực tiếp trong bước hoàn thiện đề thi sau khi lưu khung đề.
            </p>
            <Button type="button" variant="outline" size="sm" onClick={handleCreateQuestion}>
              Tạo câu hỏi mới
            </Button>
          </div>
        </div>
      </div>

      <div
        className={
          renderAsPage
            ? 'flex items-center justify-end gap-3 rounded-3xl border border-emerald-100 bg-white/95 px-8 py-6 shadow-sm'
            : 'flex items-center justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4'
        }
      >
        <Button
          type="button"
          variant={renderAsPage ? 'outline' : 'outline'}
          onClick={onClose}
          disabled={isSubmitting}
        >
          {renderAsPage ? 'Quay lại quản lý' : 'Hủy'}
        </Button>
        <Button type="submit" disabled={!canSubmit || isSubmitting}>
          {isSubmitting 
            ? (isEditMode ? 'Đang cập nhật...' : 'Đang tạo...') 
            : (isEditMode ? 'Cập nhật đề thi' : 'Tạo đề thi')}
        </Button>
      </div>
    </form>
  );

  const handleBulkCreateSuccess = useCallback(async (count: number) => {
    console.log('🎉 handleBulkCreateSuccess called with count:', count);
    console.log('📋 questionModalContext:', questionModalContext);
    
    if (!questionModalContext) {
      console.warn('⚠️ No questionModalContext found');
      return;
    }
    
    const { skillId, passageId, lesson } = questionModalContext;
    console.log('🔍 Context values:', { skillId, passageId, lessonId: lesson?.lessonId });
    
    // If creating questions for a passage, reload and auto-fill questions
    if (skillId && passageId && lesson?.lessonId) {
      console.log('✅ Calling handleReloadPassageQuestionsAfterCreate...');
      await handleReloadPassageQuestionsAfterCreate(skillId, passageId, lesson.lessonId);
      console.log('✅ handleReloadPassageQuestionsAfterCreate completed');
    } else {
      console.warn('⚠️ Missing required values for reload:', { skillId, passageId, lessonId: lesson?.lessonId });
    }
    
    // Close the modal
    console.log('🚪 Closing question modal...');
    handleCloseQuestionModal();
  }, [questionModalContext, handleReloadPassageQuestionsAfterCreate, handleCloseQuestionModal]);

  const questionModalElement =
    questionModalContext && (
      <QuestionFormModal
        isOpen={isQuestionModalOpen}
        onClose={handleCloseQuestionModal}
        onSubmit={handleQuestionModalSubmit}
        mode="create"
        question={null}
        submitting={questionSubmitting}
        questionLevels={questionLevels}
        questionTypeDetails={questionTypeDetails}
        defaultGradeId={resolvedGradeId ?? undefined}
        defaultLessonId={questionModalContext.lesson.lessonId}
        defaultLevelId={questionModalContext.levelId ?? undefined}
        defaultQuestionType={questionModalContext.questionType ?? undefined}
        defaultPassageId={questionModalContext.passageId ?? undefined}
        defaultSkillId={questionModalContext.skillId ?? undefined}
        onBulkCreateSuccess={handleBulkCreateSuccess}
      />
    );

  const questionBankElement =
    questionBankContext && (
      <QuestionBankPickerModal
        isOpen={isQuestionBankOpen}
        onClose={handleCloseQuestionBank}
        gradeId={resolvedGradeId ?? undefined}
        lessonId={questionBankContext.lesson.lessonId}
        lessonName={questionBankContext.lesson.lessonName}
        topicName={questionBankContext.topicName}
        onSelect={handleQuestionSelectedFromBank}
      />
    );

  if (renderAsPage) {
    const sections = [
      { id: 'basic', label: 'Thông tin cơ bản', icon: '📋' },
      { id: 'settings', label: 'Cài đặt', icon: '⚙️' },
      { id: 'questions', label: 'Câu hỏi', icon: '❓' },
    ];

    return (
      <>
        <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100">
          {/* Sticky Navigation Bar */}
          <div className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur-sm shadow-sm">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-1 overflow-x-auto py-3">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(section.id);
                      const element = document.getElementById(`section-${section.id}`);
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                      activeSection === section.id
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <span>{section.icon}</span>
                    <span>{section.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="space-y-10">{formElement}</div>
          </div>
        </div>
        {questionModalElement}
        {questionBankElement}
        <QuestionDetailModal
          isOpen={isQuestionDetailModalOpen}
          onClose={() => {
            setIsQuestionDetailModalOpen(false);
            setSelectedQuestionForDetail(null);
          }}
          questionId={selectedQuestionForDetail}
        />
      </>
    );
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6 sm:px-6">
        <div className="relative h-full w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl sm:h-auto">
          {formElement}
        </div>
      </div>
      {questionModalElement}
      {questionBankElement}
      <QuestionDetailModal
        isOpen={isQuestionDetailModalOpen}
        onClose={() => {
          setIsQuestionDetailModalOpen(false);
          setSelectedQuestionForDetail(null);
        }}
        questionId={selectedQuestionForDetail}
      />
    </>
  );
};
