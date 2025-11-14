import { useState } from 'react';
import { Upload, X, FileText, Package, Code } from 'lucide-react';
import { examService } from '../../../services/examService';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { notify } from '../../common/Toast';

interface ExamImportModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  matrixId?: number;
  gradeId?: number;
}

export const ExamImportModal: React.FC<ExamImportModalProps> = ({
  open,
  onClose,
  onSuccess,
  matrixId,
  gradeId,
}) => {
  const [importType, setImportType] = useState<'doc' | 'scorm' | 'qti'>('doc');
  const [file, setFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [selectedMatrixId, setSelectedMatrixId] = useState<number | undefined>(matrixId);
  const [selectedGradeId, setSelectedGradeId] = useState<number | undefined>(gradeId);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Validate file type
      const validExtensions = {
        doc: ['.docx', '.doc'],
        scorm: ['.zip'],
        qti: ['.xml'],
      };
      const fileExt = selectedFile.name.toLowerCase().substring(selectedFile.name.lastIndexOf('.'));
      if (!validExtensions[importType].includes(fileExt)) {
        notify.error(`File không hợp lệ. Vui lòng chọn file ${validExtensions[importType].join(' hoặc ')}`);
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
      let result;
      switch (importType) {
        case 'doc':
          result = await examService.importFromDoc(file, selectedMatrixId, selectedGradeId);
          break;
        case 'scorm':
          result = await examService.importFromScorm(file, selectedMatrixId, selectedGradeId);
          break;
        case 'qti':
          result = await examService.importFromQti(file, selectedMatrixId, selectedGradeId);
          break;
      }

      notify.success(
        `Nhập đề thi thành công! Đã nhập ${result.questionsImported} câu hỏi. ${result.entitiesCreated > 0 ? `Tạo mới ${result.entitiesCreated} thực thể.` : ''}`
      );
      setFile(null);
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error importing exam:', error);
      notify.error(error instanceof Error ? error.message : 'Không thể nhập đề thi');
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
              <h3 className="text-lg font-semibold text-gray-900">Nhập đề thi</h3>
              <button
                type="button"
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Import type selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Loại file
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setImportType('doc');
                      setFile(null);
                    }}
                    className={`p-3 border rounded-lg text-sm font-medium transition-colors ${
                      importType === 'doc'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <FileText className="h-5 w-5 mx-auto mb-1" />
                    DOCX
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImportType('scorm');
                      setFile(null);
                    }}
                    className={`p-3 border rounded-lg text-sm font-medium transition-colors ${
                      importType === 'scorm'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <Package className="h-5 w-5 mx-auto mb-1" />
                    SCORM
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImportType('qti');
                      setFile(null);
                    }}
                    className={`p-3 border rounded-lg text-sm font-medium transition-colors ${
                      importType === 'qti'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <Code className="h-5 w-5 mx-auto mb-1" />
                    QTI
                  </button>
                </div>
              </div>

              {/* File input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Chọn file
                </label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-gray-400 transition-colors">
                  <div className="space-y-1 text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="flex text-sm text-gray-600">
                      <label
                        htmlFor="file-upload"
                        className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                      >
                        <span>Chọn file</span>
                        <input
                          id="file-upload"
                          name="file-upload"
                          type="file"
                          className="sr-only"
                          accept={
                            importType === 'doc'
                              ? '.docx,.doc'
                              : importType === 'scorm'
                              ? '.zip'
                              : '.xml'
                          }
                          onChange={handleFileChange}
                        />
                      </label>
                      <p className="pl-1">hoặc kéo thả vào đây</p>
                    </div>
                    <p className="text-xs text-gray-500">
                      {importType === 'doc' && 'DOCX, DOC'}
                      {importType === 'scorm' && 'ZIP (SCORM package)'}
                      {importType === 'qti' && 'XML (QTI format)'}
                    </p>
                    {file && (
                      <p className="text-sm text-gray-900 mt-2 font-medium">{file.name}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Optional: Matrix ID */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ID Ma trận (tùy chọn)
                </label>
                <Input
                  type="number"
                  value={selectedMatrixId || ''}
                  onChange={(e) =>
                    setSelectedMatrixId(e.target.value ? Number(e.target.value) : undefined)
                  }
                  placeholder="Để trống nếu không có"
                />
              </div>

              {/* Optional: Grade ID */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ID Khối lớp (tùy chọn)
                </label>
                <Input
                  type="number"
                  value={selectedGradeId || ''}
                  onChange={(e) =>
                    setSelectedGradeId(e.target.value ? Number(e.target.value) : undefined)
                  }
                  placeholder="Để trống nếu không có"
                />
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
                {isImporting ? 'Đang nhập...' : 'Nhập đề thi'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

