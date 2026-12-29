// src/routes/router.tsx
import { createBrowserRouter } from "react-router-dom";
import { paths } from "./paths";
import { guard } from "@/features/auth";
import { LauncherPage } from "@/features/launcher";
import { barRoutes } from "@/features/bar/routes";
import { recipeRoutes } from "@/features/recipes/routes";

export const router = createBrowserRouter([
  {
    path: paths.login,
    lazy: () =>
      import("@/features/auth/LoginPage").then((m) => ({ Component: m.LoginPage })),
  },
  { path: paths.launcher, element: <LauncherPage /> },
  {
    path: paths.account,
    loader: guard(),
    lazy: () =>
      import("@/features/account/AccountPage").then((m) => ({ Component: m.AccountPage })),
  },
  {
    path: paths.admin,
    loader: guard("admin"),
    lazy: () =>
      import("@/features/admin/AdminPage").then((m) => ({ Component: m.AdminPage })),
  },
  ...barRoutes,
  ...recipeRoutes,
]);
