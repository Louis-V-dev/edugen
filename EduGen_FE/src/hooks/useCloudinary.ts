import { useCallback, useState } from 'react';
import { uploadToCloudinary } from '../services/cloudinaryService';

export const useCloudinary = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(async (file: File, folder?: string): Promise<string | null> => {
    setIsUploading(true);
    setError(null);
    try {
      const result = await uploadToCloudinary(file, folder);
      return result;
    } catch (err) {
      console.error('Cloudinary upload error:', err);
      const message = err instanceof Error ? err.message : 'Tải ảnh lên thất bại';
      setError(message);
      return null;
    } finally {
      setIsUploading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    upload,
    isUploading,
    error,
    clearError,
  };
};

