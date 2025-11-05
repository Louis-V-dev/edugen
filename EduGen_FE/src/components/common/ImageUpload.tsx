import { useState, useRef, useEffect } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';

interface ImageUploadProps {
  value?: File | string | null;
  onChange: (file: File | null) => void;
  onError?: (error: string) => void;
  className?: string;
  disabled?: boolean;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  value,
  onChange,
  onError,
  className = '',
  disabled = false,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!value) {
      setPreviewUrl(null);
    } else if (value instanceof File) {
      const url = URL.createObjectURL(value);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else if (typeof value === 'string') {
      setPreviewUrl(value);
    }
  }, [value]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onError?.('Vui lòng chọn file ảnh');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      onError?.('Kích thước ảnh không được vượt quá 10MB');
      return;
    }

    onError?.(undefined as any);
    onChange(file);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    setPreviewUrl(null);
    onChange(null);
    onError?.(undefined as any);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled}
      />

      {previewUrl ? (
        <div className="relative group">
          <div className="border border-gray-300 rounded-lg p-2 bg-gray-50">
            <img
              src={previewUrl}
              alt="Preview"
              className="w-full h-48 object-contain rounded bg-white"
            />
          </div>
          <button
            type="button"
            onClick={handleRemove}
            disabled={disabled}
            className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-full opacity-80 group-hover:opacity-100 transition-opacity disabled:opacity-50"
            title="Xóa ảnh"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          disabled={disabled}
          className="w-full border-2 border-dashed border-gray-300 rounded-lg p-8 hover:border-blue-500 hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="flex flex-col items-center gap-2">
            <ImageIcon className="h-12 w-12 text-gray-400" />
            <span className="text-sm text-gray-600">
              Nhấp để chọn hoặc kéo thả ảnh vào đây
            </span>
            <span className="text-xs text-gray-500">PNG, JPG, GIF tối đa 10MB</span>
          </div>
        </button>
      )}
    </div>
  );
};
