// src/shared/auth.ts
import { z } from "zod";

export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 200;
export const passwordSchema = z.string().min(PASSWORD_MIN).max(PASSWORD_MAX);

// ---- Request schemas --------------------------------------------------------
export const LoginBody = z.object({
  email: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(PASSWORD_MAX),
});
export type LoginBody = z.infer<typeof LoginBody>;

export const ChangePasswordBody = z.object({
  currentPassword: z.string().min(1).max(PASSWORD_MAX),
  newPassword: passwordSchema,
});
export type ChangePasswordBody = z.infer<typeof ChangePasswordBody>;
