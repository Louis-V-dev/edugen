import { useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { matrixService } from '../../../services/matrixService';
import { Button } from '../../common/Button';
import { notify } from '../../common/Toast';

interface MatrixExportButtonProps {
  matrixId: number;
  matrixName?: string;
}

export const MatrixExportButton: React.FC<MatrixExportButtonProps> = ({ matrixId, matrixName }) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await matrixService.exportToExcel(matrixId);
      notify.success('Đã xuất ma trận thành công');
    } catch (error) {
      console.error('Error exporting matrix:', error);
      notify.error(error instanceof Error ? error.message : 'Không thể xuất ma trận');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      disabled={isExporting}
      className="flex items-center gap-2"
      title="Xuất ma trận dạng Excel"
    >
      <FileSpreadsheet className="h-4 w-4" />
      {isExporting ? 'Đang xuất...' : 'Xuất Excel'}
    </Button>
  );
};

