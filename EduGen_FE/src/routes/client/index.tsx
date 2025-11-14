import type { RouteObject } from "react-router-dom";
import { HomePage } from "../../pages/client/home/Home";
import ClientLogin from "../../pages/client/account/ClientLogin";
import ClientRegister from "../../pages/client/account/ClientRegister";
import ForgotPassword from "../../pages/client/account/ForgotPassword";
import ResetPassword from "../../pages/client/account/ResetPassword";
import VerifyOtp from "../../pages/client/account/VerifyOtp";
import { Profile } from "../../pages/client/profile/Profile";
import { EditProfile } from "../../pages/client/profile/EditProfile";
import { AllCourses } from "../../pages/client/courses/AllCourses";
import { MyCourses } from "../../pages/client/courses/MyCourses";
import { ClassroomDetail } from "../../pages/client/courses/ClassroomDetail";
import { ClientDashboard } from "../../pages/client/dashboard/Dashboard";
import { ExportCalendar } from "../../pages/client/dashboard/ExportCalendar";
import { ClientWalletManagement } from "../../pages/client/wallet/ClientWalletManagement";
import { ExamTaking } from "../../pages/client/exam/ExamTaking";
import { ExamReview } from "../../pages/client/exam/ExamReview";
import { MyClassroom } from "../../pages/client/classroom/MyClassroom";

export const ClientRoutes: RouteObject[] = [
    { path: "/", element: <HomePage /> },
    { path: "/login", element: <ClientLogin /> },
    { path: "/register", element: <ClientRegister /> },
    { path: "/forgot-password", element: <ForgotPassword /> },
    { path: "/verify-otp", element: <VerifyOtp /> },
    { path: "/reset-password", element: <ResetPassword /> },
    { path: "/profile", element: <Profile /> },
    { path: "/profile/edit", element: <EditProfile /> },
    { path: "/courses", element: <AllCourses /> },
    { path: "/my-courses", element: <MyCourses /> },
    { path: "/my-courses/:classroomId", element: <ClassroomDetail /> },
    { path: "/dashboard", element: <ClientDashboard /> },
    { path: "/dashboard/export-calendar", element: <ExportCalendar /> },
    { path: "/wallet", element: <ClientWalletManagement /> },
    { path: "/exam/:examId", element: <ExamTaking /> },
    { path: "/exam/:examId/review", element: <ExamReview /> },
    { path: "/my-classroom", element: <MyClassroom /> },
    // Add more client routes here
];
