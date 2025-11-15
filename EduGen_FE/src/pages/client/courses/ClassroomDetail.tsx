import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, FileText, Users, Calendar, CheckCircle2, Clock, ChevronRight, User } from 'lucide-react';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { useStudentSubmissions } from '../../../hooks/useStudentSubmissions';
import { useStudentClassrooms } from '../../../hooks/useClassrooms';
import { classroomService } from '../../../services/classroomService';
import { useAuthStore } from '../../../store/useAuthStore';
import type { ClassEnrollmentResponse } from '../../../types/classroom';

export const ClassroomDetail: React.FC = () => {
  const navigate = useNavigate();
  const { classroomId } = useParams<{ classroomId: string }>();
  const { joinedClassrooms, loading: loadingClassrooms, fetchJoined } = useStudentClassrooms();
  const [enrollments, setEnrollments] = useState<ClassEnrollmentResponse[]>([]);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);
  
  // Fetch classrooms khi component mount
  useEffect(() => {
    fetchJoined().catch((err) => console.error('Failed to load classrooms', err));
  }, [fetchJoined]);
  
  // Tìm classroom từ danh sách
  const classroom = useMemo(() => {
    if (!classroomId) return null;
    return joinedClassrooms.find(c => c.id === Number(classroomId));
  }, [classroomId, joinedClassrooms]);

  // Fetch danh sách học sinh trong lớp
  const userRole = useAuthStore((state) => state.user?.role);
  const isStudent = userRole === 'STUDENT';
  
  useEffect(() => {
    const fetchEnrollments = async () => {
      if (!classroomId) return;
      
      setLoadingEnrollments(true);
      try {
        // Nếu là học sinh, dùng endpoint cho học sinh
        // Nếu là giáo viên/admin, dùng endpoint thông thường
        const data = isStudent
          ? await classroomService.getEnrollmentsForStudent(Number(classroomId))
          : await classroomService.getEnrollments(Number(classroomId));
        setEnrollments(data || []);
      } catch (err) {
        console.error('Failed to load enrollments', err);
        setEnrollments([]);
      } finally {
        setLoadingEnrollments(false);
      }
    };

    if (classroomId) {
      fetchEnrollments();
    }
  }, [classroomId, isStudent]);

  // Fetch submissions theo classroomId (API tự động filter theo studentId từ authentication)
  const { submissions: classroomSubmissions, isLoading } = useStudentSubmissions(
    'all',
    classroomId ? Number(classroomId) : undefined
  );

  // Phân loại: đã làm (submitted) và sắp tới (pending/in_progress)
  const submittedExams = useMemo(() => {
    return classroomSubmissions.filter(sub => sub.status === 'submitted');
  }, [classroomSubmissions]);

  const upcomingExams = useMemo(() => {
    return classroomSubmissions.filter(sub => 
      sub.status === 'pending' || sub.status === 'in_progress'
    );
  }, [classroomSubmissions]);

  // Map type enum sang label
  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'ASSIGNMENT':
        return 'Bài tập';
      case 'QUIZ':
        return 'Quiz';
      case 'EXAM':
        return 'Kiểm tra';
      default:
        return 'Kiểm tra';
    }
  };

  // Loading state khi đang fetch classrooms
  if (loadingClassrooms) {
    return (
      <div className="min-h-screen bg-gray-50 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Đang tải thông tin lớp học...</p>
          </Card>
        </div>
      </div>
    );
  }

  // Kiểm tra classroom sau khi đã load xong
  if (!classroomId || !classroom) {
    return (
      <div className="min-h-screen bg-gray-50 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-8 text-center">
            <p className="text-gray-500 mb-4">Không tìm thấy lớp học</p>
            <Button onClick={() => navigate('/my-courses')}>
              Quay lại danh sách lớp học
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Đang tải...</p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => navigate('/my-courses')}
            className="mb-4 flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại danh sách lớp học
          </Button>
          <Card>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-3 bg-primary-100 rounded-lg">
                    <BookOpen className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">{classroom.name}</h1>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
                  {classroom.gradeName && (
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      <span>{classroom.gradeName}</span>
                    </div>
                  )}
                  {classroom.teacherName && (
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>Giáo viên: {classroom.teacherName}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Danh sách học sinh */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Danh sách học sinh</h2>
          {loadingEnrollments ? (
            <Card>
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
                <p className="text-gray-500">Đang tải danh sách học sinh...</p>
              </div>
            </Card>
          ) : enrollments.length === 0 ? (
            <Card>
              <div className="text-center py-8 text-gray-500">
                Chưa có học sinh nào trong lớp
              </div>
            </Card>
          ) : (
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        STT
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tên đăng nhập
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thời gian tham gia
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Trạng thái
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {enrollments.map((enrollment, index) => (
                      <tr key={enrollment.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {index + 1}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-gray-400" />
                            {enrollment.studentUsername}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {enrollment.studentEmail || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(enrollment.joinedAt).toLocaleString('vi-VN')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {enrollment.status === 'ACTIVE' ? (
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                              Đang tham gia
                            </span>
                          ) : enrollment.status === 'PENDING' ? (
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                              Chờ duyệt
                            </span>
                          ) : (
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                              Đã rời lớp
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                <p className="text-sm text-gray-600">
                  Tổng số học sinh: <span className="font-semibold">{enrollments.length}</span>
                </p>
              </div>
            </Card>
          )}
        </div>

        {/* Bài kiểm tra đã làm */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Bài kiểm tra đã làm</h2>
          {submittedExams.length === 0 ? (
            <Card>
              <div className="text-center py-8 text-gray-500">
                Chưa có bài kiểm tra nào đã nộp
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {submittedExams.map((exam) => {
                const submittedDate = exam.submittedAt ? new Date(exam.submittedAt) : null;
                const showScore = exam.score !== null && exam.score !== undefined;

                return (
                  <Card key={exam.id}>
                    <div
                      onClick={() => {
                        // TODO: Navigate to exam review page
                        console.log('View exam:', exam.id);
                      }}
                      className="p-4 hover:bg-gray-50 cursor-pointer transition-colors rounded-lg border border-transparent hover:border-primary-200"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <FileText className="h-5 w-5 text-primary-600" />
                            <h3 className="text-lg font-semibold text-gray-900">{exam.title}</h3>
                            <span className="text-xs px-2 py-1 bg-primary-100 text-primary-700 rounded">
                              {getTypeLabel(exam.type)}
                            </span>
                          </div>
                          {exam.description && (
                            <p className="text-gray-600 text-sm mb-2">{exam.description}</p>
                          )}
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            {submittedDate && (
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                <span>Nộp: {submittedDate.toLocaleString('vi-VN')}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                              <span className="text-green-600 font-medium">Đã nộp</span>
                            </div>
                          </div>
                        </div>
                        <div className="ml-4 text-right">
                          {showScore && exam.score !== undefined && exam.score !== null ? (
                            <>
                              <div className="text-2xl font-bold text-primary-600 mb-1">
                                {exam.score} / {exam.totalPoints}
                              </div>
                              <div className="text-sm text-gray-600">
                                {Math.round((exam.score / exam.totalPoints) * 100)}%
                              </div>
                            </>
                          ) : (
                            <div className="text-sm text-gray-500">
                              Chưa có điểm
                            </div>
                          )}
                          <ChevronRight className="h-5 w-5 text-gray-400 mt-2" />
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Bài kiểm tra sắp tới */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Bài kiểm tra sắp tới</h2>
          {upcomingExams.length === 0 ? (
            <Card>
              <div className="text-center py-8 text-gray-500">
                Không có bài kiểm tra sắp tới
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {upcomingExams.map((exam) => {
                const deadlineDate = exam.deadline ? new Date(exam.deadline) : null;
                const isInProgress = exam.status === 'in_progress';
                const isOverdue = deadlineDate && deadlineDate < new Date() && exam.status === 'pending';

                return (
                  <Card key={exam.id}>
                    <div
                      onClick={() => {
                        if (isInProgress || exam.status === 'pending') {
                          navigate(`/exam/${exam.id}`);
                        }
                      }}
                      className="p-4 hover:bg-gray-50 cursor-pointer transition-colors rounded-lg border border-transparent hover:border-primary-200"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <FileText className="h-5 w-5 text-primary-600" />
                            <h3 className="text-lg font-semibold text-gray-900">{exam.title}</h3>
                            <span className="text-xs px-2 py-1 bg-primary-100 text-primary-700 rounded">
                              {getTypeLabel(exam.type)}
                            </span>
                          </div>
                          {exam.description && (
                            <p className="text-gray-600 text-sm mb-2">{exam.description}</p>
                          )}
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            {deadlineDate && (
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                <span>Hạn: {deadlineDate.toLocaleString('vi-VN')}</span>
                              </div>
                            )}
                            {isInProgress ? (
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4 text-blue-500" />
                                <span className="text-blue-600 font-medium">Đang làm</span>
                              </div>
                            ) : isOverdue ? (
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4 text-red-500" />
                                <span className="text-red-600 font-medium">Quá hạn</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4 text-yellow-500" />
                                <span className="text-yellow-600 font-medium">Chưa làm</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="ml-4 text-right">
                          {exam.durationMinutes && (
                            <div className="text-sm text-gray-500 mb-1">
                              {exam.durationMinutes} phút
                            </div>
                          )}
                          <div className="text-sm text-gray-500">
                            {exam.totalPoints} điểm
                          </div>
                          <ChevronRight className="h-5 w-5 text-gray-400 mt-2" />
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

