import type { RouteObject } from "react-router-dom";
import Dashboard from "../../pages/admin/dashboard/Dashboard";

export const AdminRoutes: RouteObject[] = [
    { path: "/admin", element: <Dashboard /> },
    // Add more admin routes here
];
