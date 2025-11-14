import { useState } from 'react';
import { FileText, Package, Code, Key } from 'lucide-react';
import { examService } from '../../../services/examService';
import { Button } from '../../common/Button';
import { notify } from '../../common/Toast';

interface ExamExportMenuProps {
  examId: number;
  examName?: string;
}

export const ExamExportMenu: React.FC<ExamExportMenuProps> = ({ examId, examName }) => {
  const [isExporting, setIsExporting] = useState<string | null>(null);

  const handleExport = async (type: 'doc' | 'scorm' | 'qti' | 'answer-key', label: string) => {
    setIsExporting(type);
    try {
      switch (type) {
        case 'doc':
          await examService.exportToDoc(examId);
          break;
        case 'scorm':
          await examService.exportToScorm(examId);
          break;
        case 'qti':
          await examService.exportToQti(examId);
          break;
        case 'answer-key':
          await examService.exportAnswerKey(examId);
          break;
      }
      notify.success(`Đã xuất ${label} thành công`);
    } catch (error) {
      console.error(`Error exporting ${type}:`, error);
      notify.error(error instanceof Error ? error.message : `Không thể xuất ${label}`);
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <div className="relative inline-block">
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleExport('doc', 'đề thi DOCX')}
          disabled={isExporting !== null}
          className="flex items-center gap-2"
          title="Xuất đề thi dạng DOCX"
        >
          <FileText className="h-4 w-4" />
          {isExporting === 'doc' ? 'Đang xuất...' : 'DOCX'}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleExport('scorm', 'SCORM package')}
          disabled={isExporting !== null}
          className="flex items-center gap-2"
          title="Xuất đề thi dạng SCORM"
        >
          <Package className="h-4 w-4" />
          {isExporting === 'scorm' ? 'Đang xuất...' : 'SCORM'}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleExport('qti', 'QTI XML')}
          disabled={isExporting !== null}
          className="flex items-center gap-2"
          title="Xuất đề thi dạng QTI"
        >
          <Code className="h-4 w-4" />
          {isExporting === 'qti' ? 'Đang xuất...' : 'QTI'}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleExport('answer-key', 'đáp án')}
          disabled={isExporting !== null}
          className="flex items-center gap-2"
          title="Xuất đáp án"
        >
          <Key className="h-4 w-4" />
          {isExporting === 'answer-key' ? 'Đang xuất...' : 'Đáp án'}
        </Button>
      </div>
    </div>
  );
};

