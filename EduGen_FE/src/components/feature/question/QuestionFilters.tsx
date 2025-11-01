import { useEffect, useState } from 'react';
import { Filter, RotateCw, Search } from 'lucide-react';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import type { QuestionFilters as FilterType } from '../../../types';

interface QuestionFiltersProps {
  filters: FilterType;
  onFilterChange: (filters: FilterType) => void;
  onSearch: (keyword: string) => void;
  searchKeyword: string;
  questionLevels: LevelResponse[];
  questionTypes: string[];
}

interface LevelResponse {
  id: number;
  name: string;
  displayOrder?: number;
}

export const QuestionFilters = ({
  filters,
  onFilterChange,
  onSearch,
  searchKeyword,
  questionLevels,
  questionTypes,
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

  // No need for mapping anymore, levels already have names from backend

  const getTypeDisplayName = (type: string) => {
    const mapping: Record<string, string> = {
      'MULTIPLE_CHOICE': 'Trắc nghiệm',
      'ESSAY': 'Tự luận',
    };
    return mapping[type] || type;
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
        {questionTypes.length > 0 && (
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
              {questionTypes.map((type) => (
                <option key={type} value={type}>
                  {getTypeDisplayName(type)}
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
      </div>
    </form>
  );
};

