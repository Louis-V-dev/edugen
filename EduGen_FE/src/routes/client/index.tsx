import type { RouteObject } from "react-router-dom";
import { HomePage } from "../../pages/client/home/Home";
import ClientLogin from "../../pages/client/account/ClientLogin";
import ClientRegister from "../../pages/client/account/ClientRegister";
import { Profile } from "../../pages/client/profile/Profile";
import { AllCourses } from "../../pages/client/courses/AllCourses";
import { MyCourses } from "../../pages/client/courses/MyCourses";
import { ClientDashboard } from "../../pages/client/dashboard/Dashboard";
import { ClientWalletManagement } from "../../pages/client/wallet/ClientWalletManagement";

export const ClientRoutes: RouteObject[] = [
    { path: "/", element: <HomePage /> },
    { path: "/login", element: <ClientLogin /> },
    { path: "/register", element: <ClientRegister /> },
    { path: "/profile", element: <Profile /> },
    { path: "/courses", element: <AllCourses /> },
    { path: "/my-courses", element: <MyCourses /> },
    { path: "/dashboard", element: <ClientDashboard /> },
    { path: "/wallet", element: <ClientWalletManagement /> },
    // Add more client routes here
];
