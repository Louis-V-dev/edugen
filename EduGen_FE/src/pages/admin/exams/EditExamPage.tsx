import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ExamFormModal } from '../../../components/feature/exam/ExamFormModal';
import { examService } from '../../../services/examService';
import { useState } from 'react';
import type { ExamResponseDto } from '../../../types';
import { Button } from '../../../components/common/Button';
import { ArrowLeft } from 'lucide-react';

export const EditExamPage: React.FC = () => {
  const navigate = useNavigate();
  const { examId } = useParams<{ examId: string }>();
  const [exam, setExam] = useState<ExamResponseDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const loadExam = async () => {
      if (!examId) {
        setError('Không tìm thấy ID đề thi');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const examData = await examService.getExamById(Number(examId));
        setExam(examData);
        setError(null);
      } catch (err) {
        console.error('Không thể tải thông tin đề thi:', err);
        const message = err instanceof Error ? err.message : 'Không thể tải thông tin đề thi';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    void loadExam();
  }, [examId]);

  const handleClose = () => {
    navigate('/admin/exams');
  };

  const handleUpdated = () => {
    navigate('/admin/exams', { replace: true });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary-600 border-r-transparent"></div>
              <p className="mt-4 text-sm text-gray-600">Đang tải thông tin đề thi...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !exam) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <h2 className="text-lg font-semibold text-red-900">Lỗi</h2>
            <p className="mt-2 text-sm text-red-700">{error || 'Không tìm thấy đề thi'}</p>
            <div className="mt-4">
              <Button variant="outline" onClick={handleClose} className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Quay lại quản lý
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ExamFormModal
      open
      onClose={handleClose}
      onCreated={handleUpdated}
      renderAsPage
      examId={exam.id}
      exam={exam}
    />
  );
};

export default EditExamPage;


