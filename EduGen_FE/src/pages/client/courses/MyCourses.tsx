import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, Users, RefreshCw, ArrowRight, BookOpen } from 'lucide-react';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { useStudentClassrooms } from '../../../hooks/useClassrooms';
import { useAuthStore } from '../../../store/useAuthStore';
import { ProtectedRoute } from '../../../components/common/ProtectedRoute';
import type { ClassroomResponse } from '../../../types';

export const MyCourses: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const isStudent = isAuthenticated && user?.role === 'STUDENT';

  const {
    joinedClassrooms,
    loading,
    error,
    fetchJoined,
    clearError,
  } = useStudentClassrooms();

  useEffect(() => {
    if (isStudent) {
      fetchJoined().catch((err) => console.error('Failed to load joined classrooms', err));
    }
  }, [fetchJoined, isStudent]);

  // Redirect if not student
  useEffect(() => {
    if (isAuthenticated && !isStudent) {
      navigate('/');
    }
  }, [isAuthenticated, isStudent, navigate]);

  if (!isAuthenticated) {
    return (
      <ProtectedRoute>
        <div />
      </ProtectedRoute>
    );
  }

  if (!isStudent) {
    return null;
  }

  const renderJoinedClasses = (classes: ClassroomResponse[]) => {
    if (classes.length === 0) {
      return (
        <Card className="p-8 text-center">
          <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Bạn chưa tham gia lớp học nào
          </h3>
          <p className="text-gray-600 text-sm mb-6">
            Tìm kiếm lớp học bằng tên và nhập mật khẩu do giáo viên cung cấp để tham gia.
          </p>
          <Link to="/courses">
            <Button>
              <ArrowRight className="h-5 w-5 mr-2" />
              Tìm kiếm lớp học
            </Button>
          </Link>
        </Card>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classes.map((classroom) => (
          <Card key={classroom.id} hover className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <GraduationCap className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{classroom.name}</h3>
                  {classroom.gradeName && (
                    <p className="text-sm text-gray-500 mt-1">Khối: {classroom.gradeName}</p>
                  )}
                </div>
              </div>
            </div>
            
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Users className="h-4 w-4" />
                <span>
                  Sĩ số: {classroom.studentsCount ?? 0}
                  {classroom.maxStudents ? ` / ${classroom.maxStudents}` : ''} học sinh
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500 mb-3">
                Bạn đã tham gia lớp học này
              </p>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  // TODO: Navigate to classroom detail page
                  console.log('Navigate to classroom:', classroom.id);
                }}
              >
                Xem chi tiết
              </Button>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Lớp học của tôi</h1>
              <p className="text-gray-600">Danh sách các lớp học bạn đã tham gia</p>
            </div>
            <Button
              variant="outline"
              onClick={() => fetchJoined()}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Làm mới
            </Button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <Card className="p-4 mb-6 bg-red-50 border-red-200">
            <div className="flex items-center justify-between">
              <p className="text-red-700 text-sm">{error}</p>
              <Button variant="ghost" size="sm" onClick={clearError}>
                Đóng
              </Button>
            </div>
          </Card>
        )}

        {/* Loading State */}
        {loading && joinedClassrooms.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Đang tải lớp học đã tham gia...</p>
          </Card>
        ) : (
          renderJoinedClasses(joinedClassrooms)
        )}
      </div>
    </div>
  );
};

