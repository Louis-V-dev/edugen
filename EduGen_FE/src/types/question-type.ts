// Question type metadata shared across the app.
export interface QuestionTypeDetail {
  id: number;
  name: string;
  displayName: string;
  description: string;
  requiresOptions: boolean;
  isActive?: boolean;
  isDeleted?: boolean;
}

