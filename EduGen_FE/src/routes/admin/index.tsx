import type { RouteObject } from 'react-router-dom';
import { Dashboard } from '../../pages/admin/dashboard/Dashboard';
import { GradeManagement } from '../../pages/admin/grades/GradeManagement';
import { CurriculumManagement } from '../../pages/admin/curriculum/CurriculumManagement';
import { LessonPlanManagement } from '../../pages/admin/lesson-plans/LessonPlanManagement';
import { QuestionManagement } from '../../pages/admin/questions/QuestionManagement';
import { LevelManagement } from '../../pages/admin/levels/LevelManagement';
import { QuestionTypeManagement } from '../../pages/admin/question-types/QuestionTypeManagement';
import { LessonManagement } from '../../pages/admin/lessons/LessonManagement';
import { MatrixManagement } from '../../pages/admin/matrices/MatrixManagement';
import { MatrixDetailManagement } from '../../pages/admin/matrix-details/MatrixDetailManagement';
import { TopicManagement } from '../../pages/admin/topics/TopicManagement';
import { SettingsManagement } from '../../pages/admin/settings/SettingsManagement';
import { ClassroomManagement } from '../../pages/admin/classrooms/ClassroomManagement';
import { TeacherAccountManagement } from '../../pages/admin/accounts/TeacherAccountManagement';
import { StudentAccountManagement } from '../../pages/admin/accounts/StudentAccountManagement';
import { Profile } from '../../pages/admin/profile/Profile';
import { AdminWalletManagement } from '../../pages/admin/wallet/AdminWalletManagement';

export const AdminRoutes: RouteObject[] = [
  { index: true, element: <Dashboard /> },
  { path: 'grades', element: <GradeManagement /> },
  { path: 'curriculum', element: <CurriculumManagement /> },
  { path: 'lesson-plans', element: <LessonPlanManagement /> },
  { path: 'lessons', element: <LessonManagement /> },
  { path: 'topics', element: <TopicManagement /> },
  { path: 'questions', element: <QuestionManagement /> },
  { path: 'levels', element: <LevelManagement /> },
  { path: 'question-types', element: <QuestionTypeManagement /> },
  { path: 'matrices', element: <MatrixManagement /> },
  { path: 'matrix-details', element: <MatrixDetailManagement /> },
  { path: 'classrooms', element: <ClassroomManagement /> },
  { path: 'settings', element: <SettingsManagement /> },
  { path: 'accounts/teachers', element: <TeacherAccountManagement /> },
  { path: 'accounts/students', element: <StudentAccountManagement /> },
  { path: 'wallet', element: <AdminWalletManagement /> },
  { path: 'profile', element: <Profile /> },
];
