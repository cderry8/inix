import { useAuthStore } from "@/stores/authStore";

export const API_URL =
  typeof window !== "undefined"
    ? process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

let refreshPromise: Promise<string | null> | null = null;

async function refreshTokens(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      refreshPromise = null;
      if (!res.ok) return null;
      const data = await res.json();
      const t = data.accessToken as string;
      useAuthStore.getState().setAccessToken(t);
      return t;
    })();
  }
  return refreshPromise;
}

export async function api<T = unknown>(
  path: string,
  init: RequestInit = {}
): Promise<{ ok: boolean; status: number; data?: T; error?: string }> {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  const token = useAuthStore.getState().accessToken;
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const run = () =>
    fetch(`${API_URL}${path}`, {
      ...init,
      headers,
      credentials: "include",
    });

  let res = await run();
  if (res.status === 401 && !path.startsWith("/auth/")) {
    const newT = await refreshTokens();
    if (newT) {
      headers.set("Authorization", `Bearer ${newT}`);
      res = await fetch(`${API_URL}${path}`, {
        ...init,
        headers,
        credentials: "include",
      });
    }
  }

  const text = await res.text();
  let data: T | undefined;
  let error: string | undefined;
  try {
    const parsed = text ? JSON.parse(text) : null;
    if (!res.ok) error = (parsed as { error?: string })?.error || res.statusText;
    else data = parsed as T;
  } catch {
    if (!res.ok) error = text || res.statusText;
  }
  return { ok: res.ok, status: res.status, data, error };
}
