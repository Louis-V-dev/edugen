import React from 'react';
import { Card } from '../../common/Card';
import { Button } from '../../common/Button';
import { Clock, Users, Edit, Eye, Trash2 } from 'lucide-react';

interface LessonPlanCardProps {
  id: string;
  title: string;
  grade: string;
  duration: number;
  students: number;
  createdAt: string;
  status: 'draft' | 'published' | 'archived';
  onEdit?: (id: string) => void;
  onView?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export const LessonPlanCard: React.FC<LessonPlanCardProps> = ({
  id,
  title,
  grade,
  duration,
  students,
  createdAt,
  status,
  onEdit,
  onView,
  onDelete
}) => {
  const subjectLabel = 'Ngữ văn';
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'archived':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'draft':
        return 'Bản nháp';
      case 'published':
        return 'Đã xuất bản';
      case 'archived':
        return 'Đã lưu trữ';
      default:
        return 'Không xác định';
    }
  };

  return (
    <Card hover className="h-full">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
              {title}
            </h3>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span className="font-medium">{subjectLabel}</span>
              <span>•</span>
              <span>Lớp {grade}</span>
            </div>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
            {getStatusText(status)}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-3">
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>{duration} phút</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="h-4 w-4" />
              <span>{students} học sinh</span>
            </div>
          </div>
          
          <div className="text-sm text-gray-500">
            Tạo lúc: {new Date(createdAt).toLocaleDateString('vi-VN')}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200 mt-4">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onView?.(id)}
              className="text-gray-600 hover:text-primary-600"
            >
              <Eye className="h-4 w-4 mr-1" />
              Xem
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit?.(id)}
              className="text-gray-600 hover:text-primary-600"
            >
              <Edit className="h-4 w-4 mr-1" />
              Sửa
            </Button>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete?.(id)}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};

