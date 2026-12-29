// src/shared/user.ts
import { z } from "zod";
import { passwordSchema } from "./auth";

export const ROLES = ["admin", "manager", "user"] as const;
export type Role = (typeof ROLES)[number];

export type UserDto = {
  id: number;
  email: string;
  role: Role;
  disabled: boolean;
  createdAt: number;
};

// The admin can create managers and regular users, never another admin.
export const CreateUserBody = z.object({
  email: z.string().trim().max(254).pipe(z.email()),
  password: passwordSchema,
  role: z.enum(ROLES).exclude(["admin"]),
});
export type CreateUserBody = z.infer<typeof CreateUserBody>;

// Admin editing someone else's account: enable/disable and/or reset the password.
export const UpdateUserBody = z
  .object({
    disabled: z.boolean().optional(),
    password: passwordSchema.optional(),
  })
  .refine((b) => b.disabled !== undefined || b.password !== undefined, {
    message: "Nothing to update",
  });
export type UpdateUserBody = z.infer<typeof UpdateUserBody>;
