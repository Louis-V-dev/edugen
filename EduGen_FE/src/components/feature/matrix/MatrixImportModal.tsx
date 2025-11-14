import { useState } from 'react';
import { Upload, X, FileSpreadsheet } from 'lucide-react';
import { matrixService } from '../../../services/matrixService';
import { Button } from '../../common/Button';
import { notify } from '../../common/Toast';

interface MatrixImportModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const MatrixImportModal: React.FC<MatrixImportModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const fileExt = selectedFile.name.toLowerCase().substring(selectedFile.name.lastIndexOf('.'));
      if (!['.xlsx', '.xls'].includes(fileExt)) {
        notify.error('File không hợp lệ. Vui lòng chọn file Excel (.xlsx hoặc .xls)');
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleImport = async () => {
    if (!file) {
      notify.error('Vui lòng chọn file để nhập');
      return;
    }

    setIsImporting(true);
    try {
      const result = await matrixService.importFromExcel(file);
      notify.success(
        `Nhập ma trận thành công! Đã nhập ${result.detailsImported} chi tiết. ${result.entitiesCreated > 0 ? `Tạo mới ${result.entitiesCreated} thực thể.` : ''}`
      );
      setFile(null);
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error importing matrix:', error);
      notify.error(error instanceof Error ? error.message : 'Không thể nhập ma trận');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose} />

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-6 py-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Nhập ma trận đề</h3>
              <button
                type="button"
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              {/* File input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Chọn file Excel
                </label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-gray-400 transition-colors">
                  <div className="space-y-1 text-center">
                    <FileSpreadsheet className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="flex text-sm text-gray-600">
                      <label
                        htmlFor="matrix-file-upload"
                        className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                      >
                        <span>Chọn file</span>
                        <input
                          id="matrix-file-upload"
                          name="matrix-file-upload"
                          type="file"
                          className="sr-only"
                          accept=".xlsx,.xls"
                          onChange={handleFileChange}
                        />
                      </label>
                      <p className="pl-1">hoặc kéo thả vào đây</p>
                    </div>
                    <p className="text-xs text-gray-500">XLSX, XLS</p>
                    {file && (
                      <p className="text-sm text-gray-900 mt-2 font-medium">{file.name}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="text-sm text-blue-800">
                  <strong>Lưu ý:</strong> File Excel phải có đúng định dạng với các sheet:
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>Thông tin ma trận</li>
                    <li>Chi tiết ma trận</li>
                    <li>Tỷ lệ phần trăm (tùy chọn)</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <Button type="button" variant="outline" onClick={onClose} disabled={isImporting}>
                Hủy
              </Button>
              <Button
                onClick={handleImport}
                disabled={!file || isImporting}
                className="flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                {isImporting ? 'Đang nhập...' : 'Nhập ma trận'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

