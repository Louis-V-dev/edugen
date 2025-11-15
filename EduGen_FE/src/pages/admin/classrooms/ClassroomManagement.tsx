import { useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCcw, Users, Eye, Edit2, Trash2, ShieldCheck, MailPlus, UserMinus } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { notify } from '../../../components/common/Toast';
import {
  useTeacherClassrooms,
} from '../../../hooks/useClassrooms';
import { useGrades } from '../../../hooks/useGrades';
import { useTeachers } from '../../../hooks/useAccounts';
import { useAuthStore } from '../../../store/useAuthStore';
import type {
  ClassroomCreateRequest,
  ClassroomResponse,
  ClassroomUpdateRequest,
  ClassEnrollmentResponse,
} from '../../../types';

interface ClassroomFormState {
  name: string;
  password: string;
  maxStudents: string;
  gradeId: string;
  teacherId: string;
}

const defaultFormState: ClassroomFormState = {
  name: '',
  password: '',
  maxStudents: '',
  gradeId: '',
  teacherId: '',
};

export const ClassroomManagement = () => {
  const {
    classrooms,
    selectedClassroom,
    enrollments,
    loading,
    error,
    fetchClassrooms,
    fetchClassroomDetail,
    createClassroom,
    updateClassroom,
    deleteClassroom,
    addStudent,
    removeStudent,
    clearError,
  } = useTeacherClassrooms();
  const { grades, fetchGrades, isLoading: gradesLoading } = useGrades();
  const { teachers, fetchTeachers, isLoading: teachersLoading } = useTeachers();
  const userRole = useAuthStore((state) => state.user?.role);
  const isAdmin = userRole === 'ADMIN';

  const [formState, setFormState] = useState<ClassroomFormState>(defaultFormState);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isMembersOpen, setIsMembersOpen] = useState(false);
  const [editingClassroom, setEditingClassroom] = useState<ClassroomResponse | null>(null);
  const [selectedClassroomId, setSelectedClassroomId] = useState<number | null>(null);
  const [newStudentEmail, setNewStudentEmail] = useState('');

  useEffect(() => {
    fetchClassrooms().catch((err) => console.error('Failed to load classrooms on mount', err));
    fetchGrades().catch((err) => console.error('Failed to load grades on mount', err));
    if (isAdmin) {
      fetchTeachers().catch((err) => console.error('Failed to load teachers on mount', err));
    }
  }, [fetchClassrooms, fetchGrades, fetchTeachers, isAdmin]);

  useEffect(() => {
    if (isCreateOpen && !formState.gradeId && grades.length > 0) {
      setFormState((prev) => ({ ...prev, gradeId: String(grades[0].gradeId) }));
    }
  }, [isCreateOpen, grades, formState.gradeId]);

  const totalStudents = useMemo(
    () => classrooms.reduce((acc, classroom) => acc + (classroom.studentsCount ?? 0), 0),
    [classrooms],
  );

  const openCreateModal = () => {
    const initialGradeId = grades.length > 0 ? String(grades[0].gradeId) : '';
    setFormState({ ...defaultFormState, gradeId: initialGradeId, teacherId: '' });
    setIsCreateOpen(true);
  };

  const openEditModal = (classroom: ClassroomResponse) => {
    setEditingClassroom(classroom);
    setFormState({
      name: classroom.name ?? '',
      password: '',
      maxStudents: classroom.maxStudents?.toString() ?? '',
      gradeId: classroom.gradeId !== null && classroom.gradeId !== undefined ? classroom.gradeId.toString() : '',
    });
    setIsEditOpen(true);
  };

  const closeModals = () => {
    setIsCreateOpen(false);
    setIsEditOpen(false);
    setIsMembersOpen(false);
    setEditingClassroom(null);
    setSelectedClassroomId(null);
    const initialGradeId = grades.length > 0 ? String(grades[0].gradeId) : '';
    setFormState({ ...defaultFormState, gradeId: initialGradeId, teacherId: '' });
    setNewStudentEmail('');
  };

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!formState.name.trim()) {
      notify.error('Vui lòng nhập tên lớp học');
      return;
    }
    if (!formState.password.trim()) {
      notify.error('Vui lòng nhập mật khẩu lớp học');
      return;
    }

    if (!formState.gradeId) {
      notify.error('Vui lòng chọn khối lớp');
      return;
    }

    const gradeId = Number(formState.gradeId);
    if (Number.isNaN(gradeId)) {
      notify.error('Khối lớp không hợp lệ');
      return;
    }

    const payload: ClassroomCreateRequest = {
      name: formState.name.trim(),
      password: formState.password.trim(),
      gradeId,
      maxStudents: formState.maxStudents ? Number(formState.maxStudents) : undefined,
      teacherId: formState.teacherId ? Number(formState.teacherId) : undefined,
    };

    if (payload.maxStudents !== undefined && Number.isNaN(payload.maxStudents)) {
      notify.error('Số lượng học sinh tối đa không hợp lệ');
      return;
    }

    try {
      await createClassroom(payload);
      notify.success('Tạo lớp học thành công');
      closeModals();
    } catch (err) {
      console.error('Create classroom failed', err);
      const errorMessage = err instanceof Error ? err.message : 'Không thể tạo lớp học';
      notify.error(errorMessage);
    }
  };

  const handleUpdate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingClassroom) return;

    let gradeIdValue: number | undefined;
    if (formState.gradeId) {
      const parsedGrade = Number(formState.gradeId);
      if (Number.isNaN(parsedGrade)) {
        notify.error('Khối lớp không hợp lệ');
        return;
      }
      gradeIdValue = parsedGrade;
    }

    const payload: ClassroomUpdateRequest = {
      name: formState.name.trim() || undefined,
      password: formState.password.trim() || undefined,
      gradeId: gradeIdValue,
      maxStudents: formState.maxStudents ? Number(formState.maxStudents) : undefined,
    };

    if (payload.maxStudents !== undefined && Number.isNaN(payload.maxStudents)) {
      notify.error('Số lượng học sinh tối đa không hợp lệ');
      return;
    }

    try {
      await updateClassroom(editingClassroom.id, payload);
      notify.success('Cập nhật lớp học thành công');
      closeModals();
    } catch (err) {
      console.error('Update classroom failed', err);
      const errorMessage = err instanceof Error ? err.message : 'Không thể cập nhật lớp học';
      notify.error(errorMessage);
    }
  };

  const handleDelete = async (classroom: ClassroomResponse) => {
    if (!window.confirm(`Bạn có chắc muốn xóa lớp học "${classroom.name}"?`)) {
      return;
    }
    try {
      await deleteClassroom(classroom.id);
      notify.success('Xóa lớp học thành công');
    } catch (err) {
      console.error('Delete classroom failed', err);
    }
  };

  const handleAddStudent = async (event: React.FormEvent) => {
    event.preventDefault();
    if (selectedClassroomId == null) {
      notify.error('Không xác định được lớp học');
      return;
    }
    if (!newStudentEmail.trim()) {
      notify.error('Vui lòng nhập email học sinh');
      return;
    }
    try {
      await addStudent(selectedClassroomId, { email: newStudentEmail.trim() });
      notify.success('Đã thêm học sinh vào lớp');
      setNewStudentEmail('');
    } catch (err) {
      console.error('Add student failed', err);
      const message = err instanceof Error ? err.message : 'Không thể thêm học sinh';
      notify.error(message);
    }
  };

  const handleRemoveStudent = async (studentId?: number) => {
    if (studentId == null) {
      notify.error('Không xác định được học sinh cần xóa');
      return;
    }
    if (selectedClassroomId == null) {
      notify.error('Không xác định được lớp học');
      return;
    }
    if (!window.confirm('Bạn chắc chắn muốn xóa học sinh này khỏi lớp?')) {
      return;
    }
    try {
      await removeStudent(selectedClassroomId, studentId);
      notify.success('Đã xóa học sinh khỏi lớp');
    } catch (err) {
      console.error('Remove student failed', err);
      const message = err instanceof Error ? err.message : 'Không thể xóa học sinh khỏi lớp';
      notify.error(message);
    }
  };

  const openMembersModal = async (classroomId: number) => {
    setSelectedClassroomId(classroomId);
    try {
      await fetchClassroomDetail(classroomId);
      setIsMembersOpen(true);
    } catch (err) {
      console.error('Failed to fetch classroom detail', err);
    }
  };

  const renderMembers = (items: ClassEnrollmentResponse[]) => {
    if (items.length === 0) {
      return (
        <div className="p-6 text-center text-gray-500">
          Chưa có học sinh tham gia lớp học này.
        </div>
      );
    }

    return (
      <div className="overflow-y-auto max-h-96">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tên đăng nhập</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thời gian tham gia</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {items.map((enrollment) => (
              <tr key={enrollment.id}>
                <td className="px-4 py-3 text-sm text-gray-900">{enrollment.studentUsername}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{enrollment.studentEmail ?? '-'}</td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {new Date(enrollment.joinedAt).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    {enrollment.status === 'ACTIVE' ? 'Đang tham gia' : enrollment.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="inline-flex items-center gap-1 border-red-200 text-red-600 hover:bg-red-50"
                    onClick={() => handleRemoveStudent(enrollment.studentId)}
                    disabled={loading}
                  >
                    <UserMinus className="h-4 w-4" />
                    Xóa
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý lớp học</h1>
          <p className="mt-2 text-sm text-gray-600">
            Tạo, cập nhật và theo dõi các lớp học mà bạn phụ trách.
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => fetchClassrooms()}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
          <Button
            onClick={openCreateModal}
            className="flex items-center gap-2"
            disabled={gradesLoading || grades.length === 0}
          >
            <Plus className="h-5 w-5" />
            Thêm lớp học
          </Button>
        </div>
      </div>

      {!gradesLoading && grades.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg">
          Vui lòng tạo khối lớp trước khi quản lý lớp học. Bạn có thể thêm khối lớp trong mục &quot;Quản lý khối lớp&quot;.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Tổng số lớp học</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{classrooms.length}</p>
          </div>
          <ShieldCheck className="h-10 w-10 text-primary-500" />
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Tổng học sinh</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{totalStudents}</p>
          </div>
          <Users className="h-10 w-10 text-primary-500" />
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Đang tải dữ liệu</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{loading ? 'Có' : 'Không'}</p>
          </div>
          <RefreshCcw className={`h-10 w-10 ${loading ? 'text-primary-500 animate-spin' : 'text-gray-400'}`} />
        </Card>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading && classrooms.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Đang tải dữ liệu lớp học...</div>
        ) : classrooms.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <Users className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="text-lg font-medium mb-2">Bạn chưa có lớp học nào</p>
            <p className="text-sm">Nhấn &quot;Thêm lớp học&quot; để bắt đầu quản lý lớp học của bạn.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tên lớp</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Khối lớp</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Giáo viên</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sĩ số</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Giới hạn</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {classrooms.map((classroom) => (
                  <tr key={classroom.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{classroom.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{classroom.gradeName ?? 'Chưa phân loại'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{classroom.teacherName ?? 'Chưa có'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{classroom.studentsCount ?? 0}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {classroom.maxStudents ?? 'Không giới hạn'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          className="flex items-center gap-1"
                          onClick={() => openMembersModal(classroom.id)}
                        >
                          <Eye className="h-4 w-4" />
                          Học sinh
                        </Button>
                        <Button
                          variant="outline"
                          className="flex items-center gap-1"
                          onClick={() => openEditModal(classroom)}
                        >
                          <Edit2 className="h-4 w-4" />
                          Sửa
                        </Button>
                        <Button
                          variant="outline"
                          className="flex items-center gap-1 border-red-200 text-red-600 hover:bg-red-50"
                          onClick={() => handleDelete(classroom)}
                        >
                          <Trash2 className="h-4 w-4" />
                          Xóa
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
            <form onSubmit={handleCreate}>
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Thêm lớp học mới</h2>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tên lớp học <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formState.name}
                    onChange={(event) => setFormState((prev) => ({ ...prev, name: event.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Khối lớp <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formState.gradeId}
                    onChange={(event) => setFormState((prev) => ({ ...prev, gradeId: event.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    required
                    disabled={gradesLoading || grades.length === 0}
                  >
                    <option value="" disabled>Chọn khối lớp</option>
                    {grades.map((grade) => (
                      <option key={grade.gradeId} value={grade.gradeId}>
                        {grade.gradeName}
                      </option>
                    ))}
                  </select>
                </div>
                {isAdmin && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Giáo viên phụ trách
                    </label>
                    <select
                      value={formState.teacherId}
                      onChange={(event) => setFormState((prev) => ({ ...prev, teacherId: event.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      disabled={teachersLoading || teachers.length === 0}
                    >
                      <option value="">Chọn giáo viên (để trống nếu tự gán)</option>
                      {teachers
                        .filter((teacher) => !teacher.isDeleted)
                        .map((teacher) => (
                          <option key={teacher.id} value={teacher.id}>
                            {teacher.username} {teacher.email ? `(${teacher.email})` : ''}
                          </option>
                        ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      Nếu không chọn, lớp học sẽ được gán cho bạn.
                    </p>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mật khẩu lớp học <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    value={formState.password}
                    onChange={(event) => setFormState((prev) => ({ ...prev, password: event.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    required
                    minLength={6}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Học sinh cần mật khẩu này để tham gia lớp.
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số lượng học sinh tối đa
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formState.maxStudents}
                    onChange={(event) => setFormState((prev) => ({ ...prev, maxStudents: event.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Để trống nếu không giới hạn"
                  />
                </div>
              </div>
              <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={closeModals}>
                  Hủy
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Đang xử lý...' : 'Tạo lớp học'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditOpen && editingClassroom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
            <form onSubmit={handleUpdate}>
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Cập nhật lớp học</h2>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tên lớp học
                  </label>
                  <input
                    type="text"
                    value={formState.name}
                    onChange={(event) => setFormState((prev) => ({ ...prev, name: event.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Khối lớp
                  </label>
                  <select
                    value={formState.gradeId}
                    onChange={(event) => setFormState((prev) => ({ ...prev, gradeId: event.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    disabled={gradesLoading || grades.length === 0}
                  >
                    <option value="" disabled>Chọn khối lớp</option>
                    {grades.map((grade) => (
                      <option key={grade.gradeId} value={grade.gradeId}>
                        {grade.gradeName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Đổi mật khẩu lớp học
                  </label>
                  <input
                    type="password"
                    value={formState.password}
                    onChange={(event) => setFormState((prev) => ({ ...prev, password: event.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    minLength={6}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Để trống nếu không muốn thay đổi mật khẩu.
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số lượng học sinh tối đa
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formState.maxStudents}
                    onChange={(event) => setFormState((prev) => ({ ...prev, maxStudents: event.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Để trống nếu không giới hạn"
                  />
                </div>
              </div>
              <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={closeModals}>
                  Hủy
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Đang xử lý...' : 'Cập nhật'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Members Modal */}
      {isMembersOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {selectedClassroom?.name || 'Danh sách học sinh'}
                </h2>
                {selectedClassroom?.gradeName && (
                  <p className="text-sm text-gray-500">
                    Khối lớp: {selectedClassroom.gradeName}
                  </p>
                )}
              </div>
              <Button variant="ghost" onClick={closeModals}>
                Đóng
              </Button>
            </div>
            <div className="px-6 py-4">
              <form onSubmit={handleAddStudent} className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Thêm học sinh bằng email
                  </label>
                  <input
                    type="email"
                    value={newStudentEmail}
                    onChange={(event) => setNewStudentEmail(event.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    placeholder="nhapemail@example.com"
                    required
                  />
                </div>
                <Button type="submit" className="flex items-center gap-2" disabled={loading}>
                  <MailPlus className="h-4 w-4" />
                  Thêm học sinh
                </Button>
              </form>
              {loading && selectedClassroomId == null ? (
                <div className="p-6 text-center text-gray-500">Đang tải danh sách học sinh...</div>
              ) : (
                renderMembers(enrollments)
              )}
            </div>
            <div className="px-6 py-4 border-t border-gray-200 text-right">
              <Button variant="outline" onClick={closeModals}>
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassroomManagement;

