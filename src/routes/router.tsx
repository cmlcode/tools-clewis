// src/routes/router.tsx  (React router: lives in a .tsx file, NOT in the Worker)

// React imports
import { createBrowserRouter } from "react-router-dom";
import { paths } from "./paths";
import { guard } from "@/lib/auth";

// Router/Admin Pages
import { LoginPage } from "@/auth/LoginPage";
import { LauncherPage } from "@/launcher/LauncherPage";
import { AccountPage } from "@/account/AccountPage";
import { AdminPage } from "@/admin/AdminPage";

// Bar Pages
import { barRoutes } from "@/features/bar/routes";

// Recipes Pages
import { recipeRoutes } from "@/features/recipes/routes";


export const router = createBrowserRouter([
  { path: paths.login, element: <LoginPage /> },

  // Public pages: they show or hide owner-only parts based on the logged-in role.
  // The Worker still enforces who may call the private API endpoints.
  { path: paths.launcher, element: <LauncherPage /> },

  // Pages that need a login
  { path: paths.account, loader: guard(), element: <AccountPage /> },
  { path: paths.admin, loader: guard("admin"), element: <AdminPage /> },
	...barRoutes,
	...recipeRoutes,
]);
