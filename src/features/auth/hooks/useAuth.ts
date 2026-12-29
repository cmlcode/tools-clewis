// src/features/auth/hooks/useAuth.ts
import { useEffect, useSyncExternalStore } from "react";
import { fetchStatus, logout as apiLogout, type AuthStatus } from "../api";

let status: AuthStatus | null = null;
let pending: Promise<void> | null = null;
const listeners = new Set<() => void>();

function setStatus(next: AuthStatus) {
  status = next;
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function load() {
  pending ??= fetchStatus()
    .then(setStatus)
    .catch(() => {
      pending = null; // allow a retry later
      setStatus({ loggedIn: false });
    });
  return pending;
}

/** Call after a successful login, before navigating. */
export function refreshAuth() {
  pending = null;
  return load();
}

async function logout() {
  await apiLogout();
  setStatus({ loggedIn: false });
}

export function useAuthStatus() {
  const current = useSyncExternalStore(subscribe, () => status);

  useEffect(() => {
    void load();
  }, []);

  return {
    loggedIn: current === null ? null : current.loggedIn,
    email: current?.email,
    role: current?.role,
    logout,
  };
}
