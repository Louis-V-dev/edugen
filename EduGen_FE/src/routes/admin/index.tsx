import type { RouteObject } from 'react-router-dom';
import { Dashboard } from '../../pages/admin/dashboard/Dashboard';
import { LessonPlanManagement } from '../../pages/admin/lesson-plans/LessonPlanManagement';

export const AdminRoutes: RouteObject[] = [
  { index: true, element: <Dashboard /> },
  { path: 'lesson-plans', element: <LessonPlanManagement /> },
  // Add more admin routes here
];
