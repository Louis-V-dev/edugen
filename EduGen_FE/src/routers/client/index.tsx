import type { RouteObject } from "react-router-dom";
import { HomePage } from "../../pages/client/home/Home";

export const ClientRoutes: RouteObject[] = [
    { path: "/", element: <HomePage /> },
];
