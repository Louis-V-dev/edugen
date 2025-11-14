export interface Passage {
  id: number;
  title: string;
  content: string;
  gradeId?: number | null;
  gradeName?: string | null;
  lessonId?: number | null;
  lessonName?: string | null;
}

