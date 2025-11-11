import { useCallback, useState } from 'react';

// Minimal SkillResponse type for the hook. Replace with a proper type/service when backend is available.
export interface SkillResponse {
  id: number;
  name: string;
  status: string;
}

// Fallback static list mimicking backend SkillType enum with better display names
const FALLBACK_SKILLS: SkillResponse[] = [
  { id: 1, name: 'Đọc', status: 'active' },
  { id: 2, name: 'Viết', status: 'active' },
  { id: 3, name: 'Nói và Nghe', status: 'active' },
];

export const useSkills = () => {
  const [skills, setSkills] = useState<SkillResponse[]>(FALLBACK_SKILLS);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSkills = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // If you later add a skillService, replace this with an API call.
      setSkills(FALLBACK_SKILLS);
    } catch (err) {
      console.error('Error fetching skills:', err);
      setError(err instanceof Error ? err.message : 'Không thể tải danh sách kỹ năng');
      setSkills([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    skills,
    isLoading,
    error,
    fetchSkills,
    clearError,
  };
};

