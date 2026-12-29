// src/features/admin/api.ts
import { api } from "@/routes/paths";
import { call } from "@/lib/http";
import type { CreateUserBody, UpdateUserBody, UserDto } from "@/shared/user";

export const listUsers = () => call<UserDto[]>(api.admin.users, "GET");

export const createManager = (email: string, password: string) => {
  const body: CreateUserBody = { email, password, role: "manager" };
  return call<{ ok: true }>(api.admin.users, "POST", body);
};

export const updateUser = (id: number, patch: UpdateUserBody) =>
  call<{ ok: true }>(`${api.admin.users}/${id}`, "PATCH", patch);

export const deleteUser = (id: number) => call<void>(`${api.admin.users}/${id}`, "DELETE");
