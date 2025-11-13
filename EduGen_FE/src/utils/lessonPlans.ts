import type {
  Activity,
  Assessment,
  AssessmentTypeValue,
  LessonPlan,
  LessonPlanActivityDto,
  LessonPlanAssessmentDto,
  LessonPlanPayload,
  LessonPlanResponseDto,
  LessonPlanForm,
} from '../types';
import { ASSESSMENT_TYPES } from '../constants/assessmentTypes';

const NORMALIZED_STATUS: Record<string, LessonPlan['status']> = {
  draft: 'draft',
  published: 'published',
  archived: 'archived',
};

const NORMALIZED_ACTIVITY_TYPE: Record<string, Activity['type']> = {
  introduction: 'introduction',
  main_activity: 'main_activity',
  practice: 'practice',
  assessment: 'assessment',
  conclusion: 'conclusion',
};

const fallbackStatus: LessonPlan['status'] = 'draft';
const fallbackActivityType: Activity['type'] = 'main_activity';
const supportedAssessmentTypes = new Set(
  ASSESSMENT_TYPES.map((option) => option.value.toUpperCase()),
);

const normalizeAssessmentType = (raw?: string | null): AssessmentTypeValue => {
  if (!raw) return '';

  const cleaned = raw.trim();
  if (cleaned.length === 0) {
    return '';
  }

  const upper = cleaned.replace(/[-\s]/g, '_').toUpperCase();
  if (supportedAssessmentTypes.has(upper)) {
    return upper as AssessmentTypeValue;
  }

  const lower = upper.toLowerCase();
  if (lower === 'formative') {
    return 'FORMATIVE';
  }
  if (lower === 'summative') {
    return 'SUMMATIVE';
  }

  return '';
};

const sanitizeLines = (lines?: string[]): string[] =>
  lines?.map((line) => line.trim()).filter((line) => line.length > 0) ?? [];

const sanitizeActivities = (activities?: LessonPlanActivityDto[]): Activity[] => {
  if (!activities || !activities.length) {
    return [];
  }

  return activities
    .filter((activity): activity is LessonPlanActivityDto => Boolean(activity && activity.title))
    .map((activity, index) => {
      const normalizedTypeKey = (activity.type || '').toLowerCase();
      const normalizedType = NORMALIZED_ACTIVITY_TYPE[normalizedTypeKey] ?? fallbackActivityType;

      return {
        uid: activity.uid ?? undefined,
        title: activity.title,
        description: activity.description ?? undefined,
        duration: activity.duration ?? undefined,
        type: normalizedType,
        order: activity.order ?? index,
      } satisfies Activity;
    })
    .sort((a, b) => a.order - b.order);
};

const sanitizeAssessment = (assessment?: LessonPlanAssessmentDto | null): Assessment | null => {
  if (!assessment) {
    return null;
  }

  const normalizedType = normalizeAssessmentType(assessment.type);

  return {
    type: normalizedType,
    questions: assessment.questions ?? [],
    criteria: assessment.criteria ?? [],
    points: assessment.points ?? null,
  } satisfies Assessment;
};

export const mapLessonPlanFromDto = (dto: LessonPlanResponseDto): LessonPlan => {
  const normalizedStatusKey = (dto.status || '').toLowerCase();
  const normalizedStatus = NORMALIZED_STATUS[normalizedStatusKey] ?? fallbackStatus;

  return {
    id: dto.id,
    gradeId: dto.gradeId ?? undefined,
    grade: dto.grade ?? undefined,
    lessonId: dto.lessonId ?? undefined,
    lesson: dto.lesson ?? undefined,
    title: dto.title,
    duration: dto.duration ?? undefined,
    students: dto.students ?? undefined,
    objectives: dto.objectives ?? [],
    materials: dto.materials ?? [],
    activities: sanitizeActivities(dto.activities),
    assessment: sanitizeAssessment(dto.assessment),
    status: normalizedStatus,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    createdBy: dto.createdBy,
    createdById: dto.createdById ?? undefined,
  } satisfies LessonPlan;
};

export const toLessonPlanForm = (lessonPlan?: LessonPlan | null): LessonPlanForm => ({
  gradeId: lessonPlan?.gradeId ?? '',
  curriculumId: '',
  curriculumSemesterId: '',
  lessonId: lessonPlan?.lessonId ?? '',
  title: lessonPlan?.title ?? '',
  status: lessonPlan?.status ?? fallbackStatus,
  duration: lessonPlan?.duration ?? null,
  students: lessonPlan?.students ?? null,
  objectives: lessonPlan?.objectives ?? [],
  materials: lessonPlan?.materials ?? [],
  activities: lessonPlan?.activities?.length ? lessonPlan.activities : [],
  assessment: lessonPlan?.assessment ?? null,
});

const normalizeAssessmentPayload = (assessment: LessonPlanForm['assessment']): Assessment | null => {
  if (!assessment || !assessment.type) {
    return null;
  }

  const normalizedType = normalizeAssessmentType(assessment.type);
  if (!normalizedType) {
    return null;
  }

  return {
    type: normalizedType,
    questions: sanitizeLines(assessment.questions),
    criteria: sanitizeLines(assessment.criteria),
    points: assessment.points ?? null,
  } satisfies Assessment;
};

const normalizeActivitiesPayload = (activities: LessonPlanForm['activities']): Activity[] => {
  if (!activities?.length) {
    return [];
  }

  return activities
    .filter((activity) => Boolean(activity?.title))
    .map((activity, index) => ({
      uid: activity.uid,
      title: activity.title,
      description: activity.description ?? undefined,
      duration: activity.duration ?? undefined,
      type: activity.type ?? fallbackActivityType,
      order: activity.order ?? index,
    }))
    .sort((a, b) => a.order - b.order)
    .map((activity, index) => ({ ...activity, order: index }));
};

export const buildLessonPlanPayload = (form: LessonPlanForm): LessonPlanPayload => {
  if (form.gradeId === '' || form.gradeId === null) {
    throw new Error('Không thể tạo giáo án khi thiếu khối lớp.');
  }
  if (form.lessonId === '' || form.lessonId === null || form.lessonId === undefined) {
    throw new Error('Không thể tạo giáo án khi thiếu bài học cụ thể.');
  }

  const normalizedLessonId = typeof form.lessonId === 'number'
    ? form.lessonId
    : form.lessonId
      ? Number(form.lessonId)
      : null;

  if (normalizedLessonId === null || Number.isNaN(normalizedLessonId)) {
    throw new Error('Không thể tạo giáo án khi thiếu bài học cụ thể.');
  }

  return {
    gradeId: Number(form.gradeId),
    lessonId: normalizedLessonId,
    title: form.title.trim(),
    status: form.status ?? fallbackStatus,
    duration: form.duration ?? null,
    students: form.students ?? null,
    objectives: sanitizeLines(form.objectives),
    materials: sanitizeLines(form.materials),
    activities: normalizeActivitiesPayload(form.activities),
    assessment: normalizeAssessmentPayload(form.assessment ?? null),
    createdById: undefined,
  } satisfies LessonPlanPayload;
};

