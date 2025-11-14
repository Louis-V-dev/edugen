import { useEffect, useState } from 'react';
import { Filter, RotateCw, Search } from 'lucide-react';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import type {
  QuestionFilters as FilterType,
  LevelResponse,
  LessonResponse,
  QuestionTypeDetail,
} from '../../../types';

interface QuestionFiltersProps {
  filters: FilterType;
  onFilterChange: (filters: FilterType) => void;
  onSearch: (keyword: string) => void;
  searchKeyword: string;
  questionLevels: LevelResponse[];
  questionTypeDetails: QuestionTypeDetail[];
  lessons?: LessonResponse[];
  isLessonLoading?: boolean;
}

export const QuestionFilters = ({
  filters,
  onFilterChange,
  onSearch,
  searchKeyword,
  questionLevels,
  questionTypeDetails,
  lessons = [],
  isLessonLoading = false,
}: QuestionFiltersProps) => {
  const [localKeyword, setLocalKeyword] = useState(searchKeyword);
  const [localFilters, setLocalFilters] = useState<FilterType>(filters);

  useEffect(() => {
    setLocalKeyword(searchKeyword);
    setLocalFilters(filters);
  }, [searchKeyword, filters]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSearch(localKeyword);
    onFilterChange(localFilters);
  };

  const handleReset = () => {
    setLocalKeyword('');
    setLocalFilters({});
    onSearch('');
    onFilterChange({});
  };

  const handleFilterChange = (key: keyof FilterType, value: any) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFilterChange(newFilters);
  };


  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-2 text-gray-700 mb-4">
        <Filter className="h-4 w-4" />
        <span className="font-medium">Bộ lọc và tìm kiếm</span>
      </div>

      {/* Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input
            type="text"
            placeholder="Nhập từ khóa tìm kiếm (mã câu hỏi, nội dung...)"
            value={localKeyword}
            onChange={(e) => setLocalKeyword(e.target.value)}
            leftIcon={<Search className="h-4 w-4 text-gray-400" />}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" onClick={handleReset} className="text-gray-600">
            <RotateCw className="h-4 w-4 mr-1" />
            Đặt lại
          </Button>
          <Button type="submit" className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            Tìm kiếm
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Question Type Filter */}
        {questionTypeDetails.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Loại câu hỏi
            </label>
            <select
              value={localFilters.type || ''}
              onChange={(e) => handleFilterChange('type', e.target.value || undefined)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Tất cả</option>
              {questionTypeDetails.map((type) => (
                <option key={type.name} value={type.name}>
                  {type.displayName}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Level Filter */}
        {questionLevels.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mức độ
            </label>
            <select
              value={localFilters.difficulty || ''}
              onChange={(e) => handleFilterChange('difficulty', e.target.value || undefined)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Tất cả</option>
              {questionLevels.map((level) => (
                <option key={level.id} value={level.id.toString()}>
                  {level.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Lesson Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Bài học
          </label>
          <select
            value={localFilters.lessonId || ''}
            onChange={(e) => handleFilterChange('lessonId', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            disabled={isLessonLoading || lessons.length === 0}
          >
            <option value="">Tất cả</option>
            {lessons.map((lesson) => (
              <option key={lesson.id} value={lesson.id}>
                {lesson.lessonName}
              </option>
            ))}
          </select>
          {!isLessonLoading && lessons.length === 0 && (
            <p className="mt-1 text-xs text-gray-500">Chưa có bài học phù hợp với khối lớp này</p>
          )}
          {isLessonLoading && (
            <p className="mt-1 text-xs text-gray-500">Đang tải danh sách bài học...</p>
          )}
        </div>
      </div>
    </form>
  );
};

