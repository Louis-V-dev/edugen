import type { RouteObject } from 'react-router-dom';
import { Dashboard } from '../../pages/admin/dashboard/Dashboard';
import { LessonPlanManagement } from '../../pages/admin/lesson-plans/LessonPlanManagement';
import { QuestionManagement } from '../../pages/admin/questions/QuestionManagement';
import { LevelManagement } from '../../pages/admin/levels/LevelManagement';
import { QuestionTypeManagement } from '../../pages/admin/question-types/QuestionTypeManagement';
import { LessonManagement } from '../../pages/admin/lessons/LessonManagement';

export const AdminRoutes: RouteObject[] = [
  { index: true, element: <Dashboard /> },
  { path: 'lesson-plans', element: <LessonPlanManagement /> },
  { path: 'lessons', element: <LessonManagement /> },
  { path: 'questions', element: <QuestionManagement /> },
  { path: 'levels', element: <LevelManagement /> },
  { path: 'question-types', element: <QuestionTypeManagement /> },
  // Add more admin routes here
];
