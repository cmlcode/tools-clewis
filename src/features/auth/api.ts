// src/features/auth/api.ts
import { api } from "@/routes/paths";
import type { Role } from "@/shared/user";

export type AuthStatus = { loggedIn: boolean; email?: string; role?: Role };
export type LoginResult = { ok: true } | { ok: false; error: string };

export async function fetchStatus(): Promise<AuthStatus> {
  const res = await fetch(api.auth.status, { credentials: "same-origin" });
  if (!res.ok) throw new Error("Status check failed");
  return (await res.json()) as AuthStatus;
}

export async function logout(): Promise<void> {
  const res = await fetch(api.auth.logout, { method: "POST", credentials: "same-origin" });
  if (!res.ok) throw new Error("Logout failed");
}

export async function login(email: string, password: string): Promise<LoginResult> {
  try {
    const res = await fetch(api.auth.login, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ email, password }),
    });
    if (res.ok) return { ok: true };
    // Same message for every failure (wrong password, unknown email, disabled, locked)
    return { ok: false, error: "Invalid email or password." };
  } catch {
    return { ok: false, error: "Network error. Please try again." };
  }
}
