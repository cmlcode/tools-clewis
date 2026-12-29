// src/features/auth/guard.ts
import { redirect } from "react-router-dom";
import { paths } from "@/routes/paths";
import type { Role } from "@/shared/user";
import { fetchStatus, type AuthStatus } from "./api";

export function guard(...roles: Role[]) {
  return async (): Promise<AuthStatus> => {
    const status = await fetchStatus().catch((): AuthStatus => ({ loggedIn: false }));
    if (!status.loggedIn) throw redirect(paths.login);
    if (roles.length > 0 && (!status.role || !roles.includes(status.role))) {
      throw redirect(paths.launcher);
    }
    return status;
  };
}
