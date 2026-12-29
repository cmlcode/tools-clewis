// src/shared/permissions.ts
import type { Role } from "./user";

export function isManager(role: Role | undefined) {
  return role === "admin" || role === "manager"; // keep your current rule
}
