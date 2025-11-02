import { useEffect, useState } from 'react';
import { Filter, RotateCw } from 'lucide-react';
import { Button } from '../../common/Button';
import type { Grade, LessonPlanFilters as LessonPlanFiltersType } from '../../../types';

interface LessonPlanFiltersProps {
  filters: LessonPlanFiltersType;
  grades: Grade[];
  onApply: (filters: LessonPlanFiltersType) => void;
  onReset: () => void;
  isLoading?: boolean;
}

const statusOptions = [
  { label: 'Tất cả trạng thái', value: '' },
  { label: 'Bản nháp', value: 'draft' },
  { label: 'Đã xuất bản', value: 'published' },
  { label: 'Đã lưu trữ', value: 'archived' },
];

export const LessonPlanFilters = ({
  filters,
  grades,
  onApply,
  onReset,
  isLoading = false,
}: LessonPlanFiltersProps) => {
  const [localFilters, setLocalFilters] = useState<LessonPlanFiltersType>(filters);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleChange = (key: keyof LessonPlanFiltersType, value: string | number | undefined | '') => {
    setLocalFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onApply({
      gradeId: localFilters.gradeId === '' ? undefined : localFilters.gradeId,
      status: localFilters.status || '',
    });
  };

  const handleReset = () => {
    setLocalFilters({});
    onReset();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-4 text-gray-700">
        <Filter className="h-4 w-4" />
        <span className="font-medium">Bộ lọc tìm kiếm</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Khối lớp</label>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={localFilters.gradeId ?? ''}
            onChange={(event) => {
              const value = event.target.value;
              handleChange('gradeId', value ? Number(value) : '');
            }}
          >
            <option value="">Tất cả khối lớp</option>
            {grades
              .slice()
              .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
              .map((grade) => (
                <option key={grade.id} value={grade.id}>
                  {grade.name}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={localFilters.status ?? ''}
            onChange={(event) => handleChange('status', event.target.value as LessonPlanFiltersType['status'])}
          >
            {statusOptions.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-3">
        <Button type="button" variant="ghost" onClick={handleReset} className="text-gray-600" disabled={isLoading}>
          <RotateCw className="h-4 w-4 mr-1" />
          Đặt lại
        </Button>
        <Button type="submit" variant="primary" loading={isLoading}>
          Áp dụng
        </Button>
      </div>
    </form>
  );
};

