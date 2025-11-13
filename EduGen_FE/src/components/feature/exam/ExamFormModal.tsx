import React, { useEffect, useMemo, useState } from 'react';
import { matrixService } from '../../../services/matrixService';
import { examService } from '../../../services/examService';
import { classroomService } from '../../../services/classroomService';
import type { MatrixResponse, ExamRequest, ClassroomResponse } from '../../../types';
import { getAssessmentTypeLabel } from '../../../constants/assessmentTypes';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export const ExamFormModal: React.FC<Props> = ({ open, onClose, onCreated }) => {
  const [matrices, setMatrices] = useState<MatrixResponse[]>([]);
  const [classrooms, setClassrooms] = useState<ClassroomResponse[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ExamRequest>({
    matrixId: 0,
    name: '',
    durationMinutes: 45,
    totalPoints: 10,
    classroomId: null,
  });

  useEffect(() => {
    if (!open) return;

    const loadData = async () => {
      setIsLoadingData(true);
      try {
        const [matrixData, classroomData] = await Promise.all([
          matrixService.getMatrices(),
          classroomService.getTeacherClassrooms(),
        ]);
        setMatrices(matrixData);
        setClassrooms(Array.isArray(classroomData) ? classroomData : []);
        setError(null);
      } catch (err) {
        console.error('Không thể tải dữ liệu tạo đề thi:', err);
        const message = err instanceof Error ? err.message : 'Không thể tải dữ liệu phục vụ tạo đề thi';
        setError(message);
      } finally {
        setIsLoadingData(false);
      }
    };

    loadData();
  }, [open]);

  useEffect(() => {
    if (!open) {
      setForm({
        matrixId: 0,
        name: '',
        durationMinutes: 45,
        totalPoints: 10,
        classroomId: null,
      });
      setError(null);
    }
  }, [open]);

  const handleChange = <K extends keyof ExamRequest>(field: K, value: ExamRequest[K]) => {
    if (field === 'matrixId') {
      setForm((prev) => {
        const selectedMatrix = matrices.find((matrix) => matrix.id === value);
        return {
          ...prev,
          matrixId: value as number,
          name: selectedMatrix ? `Đề thi ${selectedMatrix.name}` : '',
        };
      });
      return;
    }

    if (field === 'classroomId') {
      setForm((prev) => ({
        ...prev,
        classroomId: (value ?? null) as number | null,
      }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const availableMatrices = useMemo(() => {
    return matrices.map((matrix) => ({
      id: matrix.id,
      label: `${matrix.name}${matrix.gradeId ? ` • Khối ${matrix.gradeId}` : ''}${
        matrix.assessmentType ? ` • ${getAssessmentTypeLabel(matrix.assessmentType ?? matrix.assessmentTypeLabel)}` : ''
      }`,
    }));
  }, [matrices]);

  const filteredClassrooms = useMemo(() => {
    const selectedMatrix = matrices.find((matrix) => matrix.id === form.matrixId);
    const matrixGradeId = selectedMatrix?.gradeId;
    if (!matrixGradeId) {
      return classrooms;
    }
    return classrooms.filter((classroom) => classroom.gradeId === null || classroom.gradeId === matrixGradeId);
  }, [classrooms, matrices, form.matrixId]);

  const canSubmit = useMemo(() => {
    return (
      form.matrixId > 0 &&
      form.name.trim().length > 0 &&
      (form.durationMinutes ?? 0) > 0 &&
      (form.totalPoints ?? 0) >= 0
    );
  }, [form]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;

    setIsSubmitting(true);
    try {
      await examService.createFromMatrix({
        ...form,
        classroomId: form.classroomId ?? null,
      });
      onCreated();
      onClose();
    } catch (err) {
      console.error('Không thể tạo đề thi:', err);
      const message = err instanceof Error ? err.message : 'Không thể tạo đề thi từ ma trận';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6 sm:px-6">
      <div className="relative h-full w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-xl sm:h-auto">
        <form onSubmit={handleSubmit} className="flex h-full flex-col">
          <div className="flex items-start justify-between border-b border-gray-200 px-6 py-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Tạo đề thi từ ma trận</h2>
              <p className="mt-1 text-sm text-gray-500">
                Chọn ma trận và điều chỉnh thông tin để phát hành đề thi phù hợp với từng khối lớp.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="ml-4 rounded-full border border-gray-200 p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            >
              <span className="sr-only">Đóng</span>
              ×
            </button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Ma trận nguồn <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.matrixId ? String(form.matrixId) : ''}
                  onChange={(event) => handleChange('matrixId', Number(event.target.value))}
                  disabled={isLoadingData || availableMatrices.length === 0}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 disabled:bg-gray-100"
                >
                  <option value="">{isLoadingData ? 'Đang tải ma trận...' : 'Chọn ma trận'}</option>
                  {availableMatrices.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {availableMatrices.length === 0 && !isLoadingData && (
                  <p className="mt-1 text-xs text-orange-500">
                    Không tìm thấy ma trận nào. Vui lòng tạo ma trận trước khi tạo đề thi.
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
                <p>
                  Tên đề thi sẽ tự động lấy theo ma trận đã chọn. Bạn có thể cập nhật lại trong giao diện chi tiết nếu
                  cần.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Lớp học áp dụng</label>
                  <select
                    value={form.classroomId ?? ''}
                    onChange={(event) => {
                      const nextValue = event.target.value === '' ? null : Number(event.target.value);
                      handleChange('classroomId', nextValue as ExamRequest['classroomId']);
                    }}
                    disabled={isLoadingData}
                    className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 disabled:bg-gray-100"
                  >
                    <option value="">{isLoadingData ? 'Đang tải danh sách lớp...' : 'Chọn lớp áp dụng (không bắt buộc)'}</option>
                    {filteredClassrooms.map((classroom) => (
                      <option key={classroom.id} value={classroom.id}>
                        {classroom.name}
                        {classroom.gradeName ? ` • Khối ${classroom.gradeName}` : ''}
                      </option>
                    ))}
                  </select>
                  {classrooms.length === 0 && !isLoadingData && (
                    <p className="mt-1 text-xs text-orange-500">
                      Bạn chưa có lớp học nào. Hãy tạo lớp trong mục Quản lý lớp học để gán đề thi cho lớp cụ thể.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Thời lượng làm bài (phút) <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="number"
                    value={form.durationMinutes ?? ''}
                    onChange={(event) => handleChange('durationMinutes', Number(event.target.value))}
                    min={1}
                    placeholder="Ví dụ: 45"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Tổng điểm <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="number"
                    value={form.totalPoints ?? ''}
                    onChange={(event) => handleChange('totalPoints', Number(event.target.value))}
                    min={0}
                    placeholder="Ví dụ: 10"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Hủy
            </Button>
            <Button type="submit" disabled={!canSubmit || isSubmitting}>
              {isSubmitting ? 'Đang tạo...' : 'Tạo đề thi'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
