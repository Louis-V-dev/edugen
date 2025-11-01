import { LessonPlanCard } from '../LessonPlanCard';
import type { LessonPlan } from '../../../types';

interface LessonPlanListProps {
  lessonPlans: LessonPlan[];
  isLoading: boolean;
  onView: (lessonPlan: LessonPlan) => void;
  onEdit: (lessonPlan: LessonPlan) => void;
  onDelete: (lessonPlan: LessonPlan) => void;
}

export const LessonPlanList = ({
  lessonPlans,
  isLoading,
  onView,
  onEdit,
  onDelete,
}: LessonPlanListProps) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="animate-pulse bg-white border border-gray-200 rounded-xl p-4 h-56">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded" />
              <div className="h-3 bg-gray-200 rounded w-5/6" />
              <div className="h-3 bg-gray-200 rounded w-2/3" />
            </div>
            <div className="mt-6 h-9 bg-gray-200 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (!lessonPlans.length) {
    return (
      <div className="border border-dashed border-gray-300 rounded-xl p-12 text-center text-gray-500">
        <p className="text-lg font-medium mb-2">Chưa có giáo án nào phù hợp</p>
        <p className="text-sm">Hãy điều chỉnh bộ lọc hoặc tạo giáo án mới để bắt đầu.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {lessonPlans.map((lessonPlan) => (
        <LessonPlanCard
          key={lessonPlan.id}
          id={lessonPlan.id}
          title={lessonPlan.title}
          grade={lessonPlan.grade ?? '—'}
          duration={lessonPlan.duration ?? 0}
          students={lessonPlan.students ?? 0}
          createdAt={lessonPlan.createdAt}
          status={lessonPlan.status}
          onView={() => onView(lessonPlan)}
          onEdit={() => onEdit(lessonPlan)}
          onDelete={() => onDelete(lessonPlan)}
        />
      ))}
    </div>
  );
};

