import { useEffect, useMemo } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { X, Plus, Trash } from 'lucide-react';
import { Input } from '../../common/Input';
import { Button } from '../../common/Button';
import type { Grade, Lesson, LessonPlanForm, LessonPlan, CurriculumResponse } from '../../../types';
import { toLessonPlanForm } from '../../../utils/lessonPlans';

interface LessonPlanFormModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  defaultLessonPlan?: LessonPlan | null;
  grades: Grade[];
  lessons: Lesson[];
  curriculums: CurriculumResponse[];
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (form: LessonPlanForm) => Promise<void> | void;
}

const statusOptions: Array<{ label: string; value: LessonPlan['status'] }> = [
  { label: 'Bản nháp', value: 'draft' },
  { label: 'Đã xuất bản', value: 'published' },
  { label: 'Đã lưu trữ', value: 'archived' },
];

const activityTypeOptions = [
  { label: 'Khởi động', value: 'introduction' },
  { label: 'Hoạt động chính', value: 'main_activity' },
  { label: 'Luyện tập', value: 'practice' },
  { label: 'Đánh giá', value: 'assessment' },
  { label: 'Kết thúc', value: 'conclusion' },
];

const assessmentTypeOptions: Array<{ label: string; value: '' | 'formative' | 'summative' }> = [
  { label: 'Không áp dụng', value: '' },
  { label: 'Định kỳ', value: 'formative' },
  { label: 'Tổng kết', value: 'summative' },
];

const getLessonPlanDefaultValues = (lessonPlan?: LessonPlan | null): LessonPlanForm => ({
  ...toLessonPlanForm(lessonPlan),
});

export const LessonPlanFormModal = ({
  open,
  mode,
  defaultLessonPlan,
  grades,
  lessons,
  curriculums,
  submitting = false,
  onClose,
  onSubmit,
}: LessonPlanFormModalProps) => {
  const parseLines = (raw: string): string[] => {
    if (raw === '') {
      return [];
    }
    return raw.split('\n');
  };

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<LessonPlanForm>({
    defaultValues: getLessonPlanDefaultValues(defaultLessonPlan),
  });

  const { fields: activityFields, append, remove } = useFieldArray({
    control,
    name: 'activities',
  });

  const selectedGradeId = watch('gradeId');
  const normalizedSelectedGradeId = typeof selectedGradeId === 'number' ? selectedGradeId : null;
  const activities = watch('activities');
  const selectedLessonId = watch('lessonId');
  const selectedCurriculumId = watch('curriculumId' as any);

  // Filter curriculums by selected grade
  const filteredCurriculums = useMemo(() => {
    if (!normalizedSelectedGradeId) return [];
    return curriculums.filter(c => c.gradeId === normalizedSelectedGradeId && !c.isDeleted);
  }, [curriculums, normalizedSelectedGradeId]);

  // Get lessons for selected curriculum
  const curriculumLessons = useMemo(() => {
    if (!selectedCurriculumId) return [];
    return lessons.filter(l => l.curriculumId === selectedCurriculumId && !(l as any).isDeleted)
      .sort((a, b) => (a.lessonNo || 0) - (b.lessonNo || 0));
  }, [lessons, selectedCurriculumId]);

  // Get selected lesson
  const selectedLesson = useMemo(() => {
    if (!selectedLessonId || typeof selectedLessonId !== 'number') return null;
    return lessons.find(l => l.id === selectedLessonId);
  }, [lessons, selectedLessonId]);

  useEffect(() => {
    if (open) {
      reset(getLessonPlanDefaultValues(defaultLessonPlan));
    }
  }, [open, defaultLessonPlan, reset]);

  // Clear curriculumId và lessonId khi gradeId thay đổi
  useEffect(() => {
    if (!open || normalizedSelectedGradeId === null) {
      return;
    }
    // Clear curriculum và lesson khi grade thay đổi
    setValue('curriculumId' as any, '');
    setValue('lessonId', '');
  }, [normalizedSelectedGradeId, open, setValue]);

  // Clear lessonId khi curriculumId thay đổi
  useEffect(() => {
    if (!open) return;
    setValue('lessonId', '');
  }, [selectedCurriculumId, open, setValue]);

  // Auto-generate activities from curriculum when curriculum is selected
  useEffect(() => {
    if (!open || !selectedCurriculumId || curriculumLessons.length === 0) {
      return;
    }

    // Don't auto-generate if activities already exist (user might have edited)
    if (activities && activities.length > 0) {
      return;
    }

    // Generate activities from curriculum lessons
    const newActivities = curriculumLessons
      .map((lesson, index) => {
        // Determine activity type based on order
        let activityType: 'introduction' | 'main_activity' | 'practice' | 'assessment' | 'conclusion' = 'main_activity';
        if (index === 0) activityType = 'introduction';
        else if (index === curriculumLessons.length - 1) activityType = 'conclusion';
        else if (index < curriculumLessons.length * 0.3) {
          activityType = 'main_activity';
        } else if (index < curriculumLessons.length * 0.7) {
          activityType = 'practice';
        } else {
          activityType = 'assessment';
        }

        return {
          uid: undefined,
          title: lesson.name,
          description: lesson.lessonNo ? `Bài ${lesson.lessonNo}` : '',
          duration: undefined,
          type: activityType,
          order: index,
        };
      });

    // Replace all activities
    setValue('activities', newActivities);
  }, [selectedCurriculumId, curriculumLessons, open, activities, setValue]);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (!activities?.length) {
      return;
    }

    activities.forEach((_, index) => {
      setValue(`activities.${index}.order`, index);
    });
  }, [activities, open, setValue]);

  if (!open) {
    return null;
  }

  const handleAddActivity = () => {
    append({
      uid: undefined,
      title: '',
      description: '',
      duration: undefined,
      type: 'main_activity',
      order: activityFields.length,
    });
  };

  const handleRemoveActivity = (index: number) => {
    remove(index);
  };

  const handleFormSubmit = async (values: LessonPlanForm) => {
    await onSubmit({
      ...values,
      lessonId: typeof values.lessonId === 'number' ? values.lessonId : undefined,
      activities: values.activities?.map((activity, index) => ({
        ...activity,
        order: index,
      })) ?? [],
      assessment: values.assessment?.type
        ? {
            type: values.assessment.type,
            questions: values.assessment.questions ?? [],
            criteria: values.assessment.criteria ?? [],
            points: values.assessment.points ?? null,
          }
        : null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30 backdrop-blur-sm">
      <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {mode === 'create' ? 'Tạo giáo án mới' : 'Chỉnh sửa giáo án'}
            </h2>
            <p className="text-sm text-gray-500">Vui lòng nhập đầy đủ thông tin để đảm bảo giáo án chính xác.</p>
          </div>
          <button className="p-2 rounded-full hover:bg-gray-100 text-gray-500" onClick={onClose} type="button">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="overflow-y-auto max-h-[70vh] px-6 py-6 space-y-8">
          <div className="bg-primary-50 border border-primary-100 text-sm text-primary-700 rounded-lg px-3 py-2">
            Môn học áp dụng: <span className="font-medium">Ngữ văn</span>
          </div>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Tiêu đề giáo án"
              placeholder="Ví dụ: Bài 1 - Số học cơ bản"
              {...register('title', { required: 'Tiêu đề không được để trống' })}
              error={errors.title?.message}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Khối lớp *</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                {...register('gradeId', {
                  required: 'Vui lòng chọn khối lớp',
                  setValueAs: (value) => (value === '' ? '' : Number(value)),
                })}
              >
                <option value="">Chọn khối lớp</option>
                {grades
                  .slice()
                  .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
                  .map((grade) => (
                    <option key={grade.id} value={grade.id}>
                      {grade.name}
                    </option>
                  ))}
              </select>
              {errors.gradeId && <p className="mt-1 text-sm text-red-600">{errors.gradeId.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Khung chương trình <span className="text-red-500">*</span>
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                {...register('curriculumId' as any, {
                  required: 'Vui lòng chọn khung chương trình',
                  setValueAs: (value) => (value === '' ? '' : Number(value)),
                })}
                disabled={!normalizedSelectedGradeId}
                onChange={(e) => {
                  const value = e.target.value ? Number(e.target.value) : '';
                  setValue('curriculumId' as any, value);
                  setValue('lessonId', ''); // Clear lesson when curriculum changes
                  // Clear activities when curriculum changes to allow auto-regeneration
                  if (value) {
                    setValue('activities', []);
                  }
                }}
              >
                <option value="">{normalizedSelectedGradeId ? 'Chọn khung chương trình' : 'Chọn khối lớp trước'}</option>
                {filteredCurriculums.map((curriculum) => (
                  <option key={curriculum.id} value={curriculum.id}>
                    {curriculum.name}
                  </option>
                ))}
              </select>
              {errors.curriculumId && <p className="mt-1 text-sm text-red-600">{errors.curriculumId.message}</p>}
              {!normalizedSelectedGradeId && (
                <p className="mt-1 text-xs text-gray-500">
                  Vui lòng chọn khối lớp trước
                </p>
              )}
              {selectedCurriculumId && (
                <p className="mt-1 text-xs text-blue-600">
                  Sẽ tự động tạo hoạt động từ {curriculumLessons.length} bài học trong khung chương trình này
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bài học <span className="text-red-500">*</span>
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                {...register('lessonId', {
                  required: 'Vui lòng chọn bài học',
                  setValueAs: (value) => (value === '' ? '' : Number(value)),
                })}
                disabled={!selectedCurriculumId}
                onChange={(e) => {
                  const value = e.target.value ? Number(e.target.value) : '';
                  setValue('lessonId', value);
                }}
              >
                <option value="">{selectedCurriculumId ? 'Chọn bài học' : 'Chọn khung chương trình trước'}</option>
                {curriculumLessons.map((lesson) => (
                  <option key={lesson.id} value={lesson.id}>
                    {lesson.lessonNo ? `Bài ${lesson.lessonNo}: ${lesson.name}` : lesson.name}
                  </option>
                ))}
              </select>
              {errors.lessonId && <p className="mt-1 text-sm text-red-600">{errors.lessonId.message}</p>}
              {!selectedCurriculumId && (
                <p className="mt-1 text-xs text-gray-500">
                  Vui lòng chọn khung chương trình trước
                </p>
              )}
              {selectedLesson && (
                <p className="mt-1 text-xs text-gray-500">
                  Bài học phải cụ thể, không phải thể loại chung (VD: "Truyện cổ tích Tấm Cám" thay vì "Truyện cổ tích")
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái *</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                {...register('status', { required: 'Vui lòng chọn trạng thái' })}
              >
                {statusOptions.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Thời lượng (phút)"
              type="number"
              min={0}
              {...register('duration', {
                min: { value: 0, message: 'Thời lượng không thể âm' },
                setValueAs: (value) => (value === '' ? null : Number(value)),
              })}
              error={errors.duration?.message}
            />

            <Input
              label="Sĩ số học sinh"
              type="number"
              min={0}
              {...register('students', {
                min: { value: 0, message: 'Sĩ số không thể âm' },
                setValueAs: (value) => (value === '' ? null : Number(value)),
              })}
              error={errors.students?.message}
            />
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Controller
              control={control}
              name="objectives"
              render={({ field }) => (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mục tiêu học tập</label>
                  <textarea
                    className="w-full min-h-[120px] px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Mỗi dòng tương ứng với một mục tiêu"
                    value={field.value?.join('\n') ?? ''}
                    onChange={(event) => field.onChange(parseLines(event.target.value))}
                  />
                  <p className="mt-1 text-xs text-gray-500">Ví dụ: Giúp học sinh hiểu khái niệm số nguyên tố.</p>
                </div>
              )}
            />

            <Controller
              control={control}
              name="materials"
              render={({ field }) => (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tài liệu & Dụng cụ</label>
                  <textarea
                    className="w-full min-h-[120px] px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Mỗi dòng tương ứng với một tài liệu hoặc dụng cụ"
                    value={field.value?.join('\n') ?? ''}
                    onChange={(event) => field.onChange(parseLines(event.target.value))}
                  />
                  <p className="mt-1 text-xs text-gray-500">Ví dụ: Phiếu bài tập, bảng nhóm, video minh họa.</p>
                </div>
              )}
            />
          </section>

          <section className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Hoạt động trong tiết học</h3>
                <p className="text-sm text-gray-500">Thêm các hoạt động chính theo trình tự logic để hỗ trợ giảng dạy.</p>
              </div>
              <Button type="button" variant="outline" onClick={handleAddActivity}>
                <Plus className="h-4 w-4 mr-1" /> Thêm hoạt động
              </Button>
            </div>

            {activityFields.length === 0 && (
              <div className="text-sm text-gray-500 bg-white border border-dashed border-gray-300 rounded-lg p-4 text-center">
                Chưa có hoạt động nào. Nhấn "Thêm hoạt động" để bắt đầu.
              </div>
            )}

            <div className="space-y-4">
              {activityFields.map((activity, index) => (
                <div key={activity.id} className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-md bg-primary-100 text-primary-700">
                        Hoạt động #{index + 1}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleRemoveActivity(index)}
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <Input
                      label="Tiêu đề hoạt động"
                      placeholder="Ví dụ: Khởi động - Ôn lại kiến thức cũ"
                      {...register(`activities.${index}.title` as const, {
                        required: 'Tiêu đề hoạt động không được để trống',
                      })}
                      error={errors.activities?.[index]?.title?.message}
                    />

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Loại hoạt động</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        {...register(`activities.${index}.type` as const, {
                          required: 'Loại hoạt động không được để trống',
                        })}
                      >
                        {activityTypeOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      {errors.activities?.[index]?.type?.message && (
                        <p className="mt-1 text-sm text-red-600">{errors.activities[index]?.type?.message}</p>
                      )}
                    </div>

                    <Controller
                      control={control}
                      name={`activities.${index}.description` as const}
                      render={({ field }) => (
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả chi tiết</label>
                          <textarea
                            className="w-full min-h-[100px] px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            placeholder="Mô tả các bước thực hiện, công cụ hỗ trợ hoặc lưu ý đặc biệt"
                            value={field.value ?? ''}
                            onChange={(event) => field.onChange(event.target.value)}
                          />
                        </div>
                      )}
                    />

                    <Input
                      label="Thời lượng (phút)"
                      type="number"
                      min={0}
                      {...register(`activities.${index}.duration` as const, {
                        min: { value: 0, message: 'Thời lượng hoạt động phải >= 0' },
                        setValueAs: (value) => (value === '' ? null : Number(value)),
                      })}
                      error={errors.activities?.[index]?.duration?.message}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-6">
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Bộ đánh giá</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Controller
                  control={control}
                  name="assessment"
                  render={({ field }) => (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Hình thức đánh giá</label>
                        <select
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          value={field.value?.type ?? ''}
                          onChange={(event) => {
                            const nextType = event.target.value as '' | 'formative' | 'summative';
                            field.onChange(
                              nextType
                                ? {
                                    type: nextType,
                                    questions: field.value?.questions ?? [],
                                    criteria: field.value?.criteria ?? [],
                                    points: field.value?.points ?? null,
                                  }
                                : null
                            );
                          }}
                        >
                          {assessmentTypeOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {field.value?.type && (
                        <>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Điểm tối đa</label>
                            <input
                              type="number"
                              min={0}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                              value={field.value?.points ?? ''}
                              onChange={(event) => {
                                const rawValue = event.target.value;
                                const points = rawValue === '' ? null : Number(rawValue);
                                field.onChange({
                                  ...field.value,
                                  points,
                                });
                              }}
                            />
                          </div>

                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Câu hỏi đánh giá</label>
                            <textarea
                              className="w-full min-h-[100px] px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                              placeholder="Mỗi dòng tương ứng một câu hỏi"
                              value={field.value?.questions?.join('\n') ?? ''}
                              onChange={(event) => {
                                const questions = parseLines(event.target.value);
                                field.onChange({
                                  ...field.value,
                                  questions,
                                });
                              }}
                            />
                          </div>

                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu chí đánh giá</label>
                            <textarea
                              className="w-full min-h-[100px] px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                              placeholder="Mỗi dòng tương ứng một tiêu chí"
                              value={field.value?.criteria?.join('\n') ?? ''}
                              onChange={(event) => {
                                const criteria = parseLines(event.target.value);
                                field.onChange({
                                  ...field.value,
                                  criteria,
                                });
                              }}
                            />
                          </div>
                        </>
                      )}
                    </>
                  )}
                />
              </div>
            </div>
          </section>

          <div className="sticky bottom-0 bg-white border-t border-gray-200 pt-4 pb-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" className="text-gray-600" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {mode === 'create' ? 'Tạo giáo án' : 'Lưu thay đổi'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

