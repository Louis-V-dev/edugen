import { useEffect, useState } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, RotateCcw, X } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { useGrades } from '../../../hooks/useGrades';
import type { GradeResponse } from '../../../types/grade';
import { notify } from '../../../components/common/Toast';

interface GradeForm {
  gradeName: string;
  gradeLevel: number;
  curriculumType: string;
  description?: string | null;
  status?: 'active' | 'inactive';
}

export const GradeManagement = () => {
  const {
    grades,
    isLoading,
    error,
    fetchGrades,
    createGrade,
    updateGrade,
    deleteGrade,
    restoreGrade,
    clearError,
  } = useGrades();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingGrade, setEditingGrade] = useState<GradeResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<GradeForm>({ 
    gradeName: '', 
    gradeLevel: 1,
    curriculumType: 'Cơ bản',
    description: null,
    status: 'active'
  });
  const [showDeletedOnly, setShowDeletedOnly] = useState(false);

  // Danh sách khối lớp có sẵn (từ lớp 1 đến lớp 12)
  const gradeOptions = Array.from({ length: 12 }, (_, i) => ({
    label: `Khối ${i + 1}`,
    value: `Khối ${i + 1}`,
    level: i + 1
  }));

  // Kiểm tra xem gradeName có trong danh sách không
  const isGradeNameInList = (gradeName: string): boolean => {
    return gradeOptions.some(option => option.value === gradeName || option.label === gradeName);
  };

  // Hàm extract số từ tên khối lớp
  const extractGradeLevel = (gradeName: string): number | null => {
    const match = gradeName.match(/\d+/);
    return match ? parseInt(match[0], 10) : null;
  };

  // Handler khi chọn tên khối lớp từ dropdown
  const handleGradeNameChange = (gradeName: string) => {
    const level = extractGradeLevel(gradeName);
    setFormData({
      ...formData,
      gradeName: gradeName,
      gradeLevel: level || formData.gradeLevel
    });
  };

  useEffect(() => {
    fetchGrades();
  }, [fetchGrades]);

  const handleCreate = () => {
    setFormMode('create');
    setEditingGrade(null);
    setFormData({ 
      gradeName: '', 
      gradeLevel: 1,
      curriculumType: 'Cơ bản',
      description: null,
      status: 'active'
    });
    setIsFormOpen(true);
  };

  const handleEdit = (grade: GradeResponse) => {
    setFormMode('edit');
    setEditingGrade(grade);
    setFormData({ 
      gradeName: grade.gradeName,
      gradeLevel: grade.gradeLevel,
      curriculumType: grade.curriculumType,
      description: grade.description || null,
      status: grade.status === 'active' ? 'active' : 'inactive'
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (gradeId: number) => {
    const gradeToDelete = grades.find(g => g.gradeId === gradeId);
    const gradeName = gradeToDelete?.gradeName || 'khối lớp này';
    
    if (window.confirm(`Bạn có chắc chắn muốn xóa "${gradeName}"?`)) {
      try {
        await deleteGrade(gradeId);
        notify.success('Xóa khối lớp thành công!', { autoClose: 2000 });
        // Refresh danh sách sau khi xóa
        await fetchGrades();
      } catch (err) {
        console.error('Error deleting grade:', err);
        const errorMessage = err instanceof Error ? err.message : 'Không thể xóa khối lớp';
        notify.error(errorMessage);
      }
    }
  };

  const handleRestore = async (gradeId: number) => {
    const gradeToRestore = grades.find(g => g.gradeId === gradeId);
    const gradeName = gradeToRestore?.gradeName || 'khối lớp này';
    
    if (window.confirm(`Bạn có chắc chắn muốn khôi phục "${gradeName}"?`)) {
      try {
        await restoreGrade(gradeId);
        notify.success('Khôi phục khối lớp thành công!', { autoClose: 2000 });
        // Refresh danh sách sau khi khôi phục
        await fetchGrades();
      } catch (err) {
        console.error('Error restoring grade:', err);
        const errorMessage = err instanceof Error ? err.message : 'Không thể khôi phục khối lớp';
        notify.error(errorMessage);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.gradeName.trim()) {
      alert('Vui lòng nhập tên khối lớp');
      return;
    }

    if (!formData.gradeLevel || formData.gradeLevel < 1) {
      alert('Vui lòng nhập cấp độ lớp hợp lệ (từ 1 trở lên)');
      return;
    }

    setSubmitting(true);
    try {
      if (formMode === 'create') {
        const created = await createGrade({ 
          gradeName: formData.gradeName.trim(),
          gradeLevel: formData.gradeLevel,
          curriculumType: formData.curriculumType,
          description: formData.description || '',
          status: formData.status || 'active'
        });
        if (created) {
          notify.success('Tạo khối lớp thành công!', { autoClose: 2000 });
          setIsFormOpen(false);
          setEditingGrade(null);
          setFormData({ 
            gradeName: '', 
            gradeLevel: 1,
            curriculumType: 'Cơ bản',
            description: null,
            status: 'active'
          });
        }
      } else if (editingGrade) {
        const updated = await updateGrade(editingGrade.gradeId, { 
          gradeName: formData.gradeName.trim(),
          gradeLevel: formData.gradeLevel,
          curriculumType: formData.curriculumType,
          description: formData.description || '',
          status: formData.status || 'active'
        });
        if (updated) {
          notify.success('Cập nhật khối lớp thành công!', { autoClose: 2000 });
          setIsFormOpen(false);
          setEditingGrade(null);
          setFormData({ 
            gradeName: '', 
            gradeLevel: 1,
            curriculumType: 'Cơ bản',
            description: null,
            status: 'active'
          });
        }
      }
    } catch (err) {
      console.error('Error submitting grade:', err);
      const errorMessage = err instanceof Error ? err.message : 'Có lỗi xảy ra';
      notify.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý khối lớp</h1>
          <p className="mt-2 text-sm text-gray-600">
            Quản lý các khối lớp (Lớp 1, Lớp 2, Lớp 3, ...)
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={fetchGrades}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <RefreshCcw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
          <Button
            onClick={handleCreate}
            className="flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Thêm khối lớp
          </Button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p>{error}</p>
          <Button
            variant="ghost"
            onClick={clearError}
            className="mt-2 text-sm"
          >
            Đóng
          </Button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng khối lớp</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{grades.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đang hoạt động</div>
          <div className="text-2xl font-bold text-green-600 mt-1">
            {grades.filter(g => g.status === 'active').length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Không hoạt động</div>
          <div className="text-2xl font-bold text-red-600 mt-1">
            {grades.filter(g => g.status === 'inactive' || g.status === 'deleted').length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đang tải</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {isLoading ? '...' : 'Xong'}
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showDeletedOnly}
              onChange={(e) => setShowDeletedOnly(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Chỉ hiển thị khối lớp đã xóa</span>
          </label>
        </div>
      </div>

      {/* Grade List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">
            <div className="animate-pulse">Đang tải...</div>
          </div>
        ) : (
          (() => {
            const filteredGrades = grades.filter(grade => showDeletedOnly ? grade.status === 'deleted' : grade.status !== 'deleted');
            return filteredGrades.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <p className="text-lg font-medium mb-2">
                  {showDeletedOnly ? 'Không có khối lớp nào đã xóa' : 'Chưa có khối lớp nào'}
                </p>
                <p className="text-sm">
                  {showDeletedOnly 
                    ? 'Tất cả khối lớp đang hoạt động.' 
                    : 'Hãy tạo khối lớp mới để bắt đầu.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                   <thead className="bg-gray-50 border-b border-gray-200">
                     <tr>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                         STT
                       </th>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                         Tên khối lớp
                       </th>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                         Loại chương trình
                       </th>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                         Mô tả
                       </th>
                       <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                         Trạng thái
                       </th>
                       <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                         Thao tác
                       </th>
                     </tr>
                   </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredGrades
                      .sort((a, b) => {
                        // Sắp xếp: deleted ở cuối, sau đó theo gradeLevel
                        if ((a.status === 'deleted') !== (b.status === 'deleted')) {
                          return a.status === 'deleted' ? 1 : -1;
                        }
                        return b.gradeLevel - a.gradeLevel; // Sắp xếp giảm dần (lớp 8, 7, 6...)
                      })
                      .map((grade, index) => (
                        <tr 
                          key={grade.gradeId} 
                          className={`hover:bg-gray-50 ${grade.status === 'deleted' ? 'opacity-60 bg-red-50' : ''}`}
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {index + 1}
                          </td>
                           <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                             {grade.gradeName}
                           </td>
                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                             {grade.curriculumType}
                           </td>
                           <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                             {grade.description || (
                               <span className="text-gray-400 italic">Chưa có mô tả</span>
                             )}
                           </td>
                           <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {grade.status === 'deleted' ? (
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                Đã xóa
                              </span>
                            ) : grade.status === 'inactive' ? (
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                Không hoạt động
                              </span>
                            ) : (
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                Hoạt động
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              {grade.status === 'deleted' ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleRestore(grade.gradeId)}
                                  className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                >
                                  <RotateCcw className="h-4 w-4 mr-1" />
                                  Khôi phục
                                </Button>
                              ) : (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEdit(grade)}
                                    className="text-blue-600 hover:text-blue-700"
                                    title="Chỉnh sửa"
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleDelete(grade.gradeId)}
                                    className="text-red-600 hover:text-red-700"
                                    title="Xóa"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            );
          })()
        )}
      </div>

      {/* Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setIsFormOpen(false)} />

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit}>
                {/* Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {formMode === 'create' ? 'Thêm khối lớp mới' : 'Chỉnh sửa khối lớp'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                 {/* Body */}
                 <div className="px-6 py-4 space-y-4">
                   <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">
                       Tên khối lớp <span className="text-red-500">*</span>
                     </label>
                     <select
                       value={isGradeNameInList(formData.gradeName) ? formData.gradeName : ''}
                       onChange={(e) => handleGradeNameChange(e.target.value)}
                       className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                       required
                       autoFocus
                     >
                       <option value="">-- Chọn khối lớp --</option>
                       {gradeOptions.map((option) => (
                         <option key={option.level} value={option.value}>
                           {option.label}
                         </option>
                       ))}
                     </select>
                     {!isGradeNameInList(formData.gradeName) && formData.gradeName && (
                       <p className="mt-1 text-xs text-amber-600">
                         ⚠️ Giá trị hiện tại "{formData.gradeName}" không có trong danh sách. Vui lòng chọn lại.
                       </p>
                     )}
                     {/* Ẩn trường Cấp độ - tự động điền từ Tên khối lớp, chỉ dùng để sắp xếp/lọc nội bộ */}
                     {/* gradeLevel sẽ tự động được extract và gửi trong request, không hiển thị cho người dùng */}
                   </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Loại chương trình <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.curriculumType}
                      onChange={(e) => setFormData({ ...formData, curriculumType: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="Cơ bản">Cơ bản</option>
                      <option value="Nâng cao">Nâng cao</option>
                      <option value="Lớp chuyên">Lớp chuyên</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mô tả
                    </label>
                    <textarea
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value || null })}
                      placeholder="Nhập mô tả cho khối lớp..."
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Trạng thái <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.status || 'active'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="active">Hoạt động</option>
                      <option value="inactive">Không hoạt động</option>
                    </select>
                  </div>
                </div>

                {/* Footer */}
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsFormOpen(false)}
                    disabled={submitting}
                  >
                    Hủy
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center gap-2"
                  >
                    {submitting ? 'Đang lưu...' : formMode === 'create' ? 'Tạo khối lớp' : 'Cập nhật'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

