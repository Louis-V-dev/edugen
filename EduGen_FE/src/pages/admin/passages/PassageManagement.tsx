import { useEffect, useState } from 'react';
import { Plus, RefreshCcw, Edit, Trash2, RotateCcw } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { PassageFormModal } from '../../../components/feature/passage/PassageFormModal';
import { usePassages } from '../../../hooks/usePassages';
import { useSkills } from '../../../hooks/useSkills';
import type { Passage } from '../../../types';

export const PassageManagement = () => {
  const {
    passages,
    fetchPassages,
    fetchPassage,
    createPassage,
    updatePassage,
    deletePassage,
    restorePassage,
    isLoading,
    error,
    clearError,
  } = usePassages();

  const { skills } = useSkills();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingPassage, setEditingPassage] = useState<Passage | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedSkillId, setSelectedSkillId] = useState<number | undefined>(undefined);

  useEffect(() => {
    fetchPassages(selectedSkillId);
  }, [fetchPassages, selectedSkillId]);

  const handleCreate = () => {
    setFormMode('create');
    setEditingPassage(null);
    setIsFormOpen(true);
  };

  const handleEdit = async (passage: Passage) => {
    try {
      const response = await fetchPassage(passage.id);
      if (response.success && response.data) {
        setEditingPassage(response.data);
        setFormMode('edit');
        setIsFormOpen(true);
      }
    } catch (err) {
      console.error('Error fetching passage:', err);
      alert('Không thể tải thông tin bài đọc');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa bài đọc này?')) {
      try {
        const response = await deletePassage(id);
        if (response.success) {
          fetchPassages(selectedSkillId);
          alert('Xóa bài đọc thành công');
        } else {
          alert(response.message || 'Xóa bài đọc thất bại');
        }
      } catch (err) {
        console.error('Error deleting passage:', err);
        alert('Có lỗi xảy ra khi xóa bài đọc');
      }
    }
  };

  const handleRestore = async (id: number) => {
    try {
      const response = await restorePassage(id);
      if (response.success) {
        fetchPassages(selectedSkillId);
        alert('Khôi phục bài đọc thành công');
      } else {
        alert(response.message || 'Khôi phục bài đọc thất bại');
      }
    } catch (err) {
      console.error('Error restoring passage:', err);
      alert('Có lỗi xảy ra khi khôi phục bài đọc');
    }
  };

  const handleSubmit = async (data: { title: string; content: string; skillId?: number }) => {
    setSubmitting(true);
    try {
      let response;
      if (formMode === 'create') {
        response = await createPassage(data);
      } else if (editingPassage) {
        response = await updatePassage(editingPassage.id, data);
      }

      if (response?.success) {
        setIsFormOpen(false);
        setEditingPassage(null);
        fetchPassages(selectedSkillId);
        alert(formMode === 'create' ? 'Tạo bài đọc thành công' : 'Cập nhật bài đọc thành công');
      } else {
        alert(response?.message || 'Có lỗi xảy ra');
      }
    } catch (err) {
      console.error('Error submitting passage:', err);
      alert('Có lỗi xảy ra khi tạo/cập nhật bài đọc');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefresh = () => {
    fetchPassages(selectedSkillId);
  };

  const getSkillName = (skillId?: number | null) => {
    if (!skillId) return '-';
    const skill = skills.find((s) => s.id === skillId);
    return skill ? skill.displayName ?? skill.name : `ID: ${skillId}`;
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý bài đọc</h1>
          <p className="mt-1 text-sm text-gray-600">Quản lý các đoạn văn, bài thơ, bài văn dùng cho câu hỏi đọc</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleRefresh} disabled={isLoading}>
            <RefreshCcw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Thêm bài đọc
          </Button>
        </div>
      </div>

      {/* Filter */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Lọc theo kỹ năng
        </label>
        <select
          value={selectedSkillId ?? ''}
          onChange={(e) => setSelectedSkillId(e.target.value ? Number(e.target.value) : undefined)}
          className="w-full max-w-xs border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Tất cả kỹ năng</option>
          {skills.map((skill) => (
            <option key={skill.id} value={skill.id}>
              {skill.displayName ?? skill.name}
            </option>
          ))}
        </select>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-800">{error}</p>
          <Button variant="ghost" size="sm" onClick={clearError} className="mt-2">
            Đóng
          </Button>
        </div>
      )}

      {/* Passages List */}
      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Đang tải...</p>
        </div>
      ) : passages.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center text-sm text-gray-600">
          Chưa có bài đọc nào. Hãy thêm bài đọc mới để bắt đầu.
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tiêu đề
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Kỹ năng
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nội dung
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {passages.map((passage) => (
                  <tr key={passage.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {passage.id}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {passage.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {getSkillName(passage.skillId)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-md">
                      <div
                        className="line-clamp-2"
                        dangerouslySetInnerHTML={{
                          __html: passage.content.substring(0, 200) + (passage.content.length > 200 ? '...' : ''),
                        }}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(passage)}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(passage.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Form Modal */}
      <PassageFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingPassage(null);
        }}
        onSubmit={handleSubmit}
        mode={formMode}
        passage={editingPassage}
        submitting={submitting}
      />
    </div>
  );
};





