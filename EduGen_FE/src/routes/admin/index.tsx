import type { RouteObject } from 'react-router-dom';
import { Dashboard } from '../../pages/admin/dashboard/Dashboard';
import { GradeManagement } from '../../pages/admin/grades/GradeManagement';
import { LessonPlanManagement } from '../../pages/admin/lesson-plans/LessonPlanManagement';
import { QuestionManagement } from '../../pages/admin/questions/QuestionManagement';
import { LevelManagement } from '../../pages/admin/levels/LevelManagement';
import { QuestionTypeManagement } from '../../pages/admin/question-types/QuestionTypeManagement';
import { LessonManagement } from '../../pages/admin/lessons/LessonManagement';
import { SettingsManagement } from '../../pages/admin/settings/SettingsManagement';

export const AdminRoutes: RouteObject[] = [
  { index: true, element: <Dashboard /> },
  { path: 'grades', element: <GradeManagement /> },
  { path: 'lesson-plans', element: <LessonPlanManagement /> },
  { path: 'lessons', element: <LessonManagement /> },
  { path: 'questions', element: <QuestionManagement /> },
  { path: 'levels', element: <LevelManagement /> },
  { path: 'question-types', element: <QuestionTypeManagement /> },
  { path: 'settings', element: <SettingsManagement /> },
  // Add more admin routes here
];
