// src/lib/http.ts
// Tiny fetch wrapper for the JSON API.
// `request` throws on failure; `call` returns a result object instead.

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    /** The server's own error text, if it sent any. */
    public serverError?: string,
  ) {
    super(message);
  }
}

export async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: "same-origin",
    ...init,
    headers: init.body ? { "Content-Type": "application/json", ...init.headers } : init.headers,
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string; code?: string } | null;
    throw new ApiError(res.status, body?.error || `Request failed (${res.status})`, body?.code, body?.error);
  }

  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export async function call<T>(url: string, method: string, body?: unknown): Promise<ApiResult<T>> {
  try {
    const data = await request<T>(url, {
      method,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { ok: true, data };
  } catch (err) {
    if (!(err instanceof ApiError)) return { ok: false, error: "Network error. Please try again." };
    if (err.status === 401) return { ok: false, error: "Your session expired. Please log in again." };
    return { ok: false, error: err.serverError ?? "Something went wrong." };
  }
}
