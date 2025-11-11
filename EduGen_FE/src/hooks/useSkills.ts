import { useCallback, useState } from 'react';

// Minimal SkillResponse type for the hook. Replace with a proper type/service when backend is available.
export interface SkillResponse {
  id: number;
  name: string;
}

// Fallback static list mimicking backend SkillType enum
const FALLBACK_SKILLS: SkillResponse[] = [
  { id: 1, name: 'DOC' },
  { id: 2, name: 'VIET' },
  { id: 3, name: 'NOI_VA_NGHE' },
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

