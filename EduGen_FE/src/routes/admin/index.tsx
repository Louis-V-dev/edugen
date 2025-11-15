import type { RouteObject } from "react-router-dom";
import { Dashboard } from "../../pages/admin/dashboard/Dashboard";
import { GradeManagement } from "../../pages/admin/grades/GradeManagement";
import { CurriculumManagement } from "../../pages/admin/curriculum/CurriculumManagement";
import { LessonPlanManagement } from "../../pages/admin/lesson-plans/LessonPlanManagement";
import { QuestionManagement } from "../../pages/admin/questions/QuestionManagement";
import { LevelManagement } from "../../pages/admin/levels/LevelManagement";
import { MatrixManagement } from "../../pages/admin/matrices/MatrixManagement";
import MatrixDetailsPage from "../../pages/admin/matrices/MatrixDetailsPage";
import { MatrixDetailManagement } from "../../pages/admin/matrix-details/MatrixDetailManagement";
import { TopicManagement } from "../../pages/admin/topics/TopicManagement";
import { SettingsManagement } from "../../pages/admin/settings/SettingsManagement";
import { ClassroomManagement } from "../../pages/admin/classrooms/ClassroomManagement";
import { TeacherAccountManagement } from "../../pages/admin/accounts/TeacherAccountManagement";
import { StudentAccountManagement } from "../../pages/admin/accounts/StudentAccountManagement";
import { Profile } from "../../pages/admin/profile/Profile";
import { EditProfile } from "../../pages/admin/profile/EditProfile";
import { WalletManagement } from "../../pages/admin/wallet/WalletManagement";
import { ExamManagement } from "../../pages/admin/exams/ExamManagement";
import ExamCreatePage from "../../pages/admin/exams/ExamCreatePage";
import EditExamPage from "../../pages/admin/exams/EditExamPage";
import { AdminWalletManagement } from "../../pages/admin/wallet/AdminWalletManagement";
import { PassageManagement } from "../../pages/admin/passages/PassageManagement";
import { GradingManagement } from "../../pages/admin/grading/GradingManagement";

export const AdminRoutes: RouteObject[] = [
  { index: true, element: <Dashboard /> },
  { path: "grades", element: <GradeManagement /> },
  { path: "curriculum", element: <CurriculumManagement /> },
  { path: "lesson-plans", element: <LessonPlanManagement /> },
  { path: "topics", element: <TopicManagement /> },
  { path: "questions", element: <QuestionManagement /> },
  { path: "passages", element: <PassageManagement /> },
  { path: "levels", element: <LevelManagement /> },
  { path: "matrices", element: <MatrixManagement /> },
  { path: "matrices/:matrixId", element: <MatrixDetailsPage /> },
  { path: "matrix-details", element: <MatrixDetailManagement /> },
  { path: "exams", element: <ExamManagement /> },
  { path: "exams/create", element: <ExamCreatePage /> },
  { path: "exams/:examId/edit", element: <EditExamPage /> },
  { path: "grading", element: <GradingManagement /> },
  { path: "classrooms", element: <ClassroomManagement /> },
  { path: "settings", element: <SettingsManagement /> },
  { path: "accounts/teachers", element: <TeacherAccountManagement /> },
  { path: "accounts/students", element: <StudentAccountManagement /> },
  { path: "wallet", element: <AdminWalletManagement /> },
  { path: "profile", element: <Profile /> },
  { path: "profile/edit", element: <EditProfile /> },
];
