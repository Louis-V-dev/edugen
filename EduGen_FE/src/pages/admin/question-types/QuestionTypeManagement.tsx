import { useEffect, useState } from 'react';
import { RefreshCcw, Info } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { apiClient } from '../../../services/api';

interface QuestionTypeDetail {
  name: string;
  displayName: string;
  description: string;
}

export const QuestionTypeManagement = () => {
  const [questionTypes, setQuestionTypes] = useState<string[]>([]);
  const [questionTypeDetails, setQuestionTypeDetails] = useState<QuestionTypeDetail[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchQuestionTypes = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [typesRes, detailsRes] = await Promise.all([
        apiClient.getQuestionTypes(),
        apiClient.getQuestionTypeDetails(),
      ]);

      if (typesRes.success && typesRes.data) {
        setQuestionTypes(typesRes.data);
      }

      if (detailsRes.success && detailsRes.data) {
        setQuestionTypeDetails(detailsRes.data);
      }
    } catch (err) {
      console.error('Error fetching question types:', err);
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách loại câu hỏi');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestionTypes();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý loại câu hỏi</h1>
          <p className="mt-2 text-sm text-gray-600">
            Xem thông tin các loại câu hỏi có trong hệ thống (Trắc nghiệm, Tự luận)
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={fetchQuestionTypes}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <RefreshCcw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p>{error}</p>
          <Button
            variant="ghost"
            onClick={() => setError(null)}
            className="mt-2 text-sm"
          >
            Đóng
          </Button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng loại câu hỏi</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{questionTypes.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đang hoạt động</div>
          <div className="text-2xl font-bold text-green-600 mt-1">{questionTypes.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Đang tải</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {isLoading ? '...' : 'Xong'}
          </div>
        </div>
      </div>

      {/* Question Type List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">
            <div className="animate-pulse">Đang tải...</div>
          </div>
        ) : questionTypeDetails.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p className="text-lg font-medium mb-2">Chưa có loại câu hỏi nào</p>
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
                    Mã loại
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tên hiển thị
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mô tả
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {questionTypeDetails.map((type, index) => (
                  <tr key={type.name} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      {type.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {type.displayName}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {type.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Info Card */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="text-sm font-medium text-blue-900 mb-1">
              Thông tin về loại câu hỏi
            </h3>
            <p className="text-sm text-blue-800">
              Loại câu hỏi được quản lý dưới dạng enum trong hệ thống. 
              Hiện tại có 2 loại: <strong>Trắc nghiệm (MULTIPLE_CHOICE)</strong> và <strong>Tự luận (ESSAY)</strong>.
              Để thêm hoặc sửa đổi loại câu hỏi, cần cập nhật enum trong mã nguồn backend.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

