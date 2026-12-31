/**
 * API client foundation for KrishiHaat client.
 *
 * Reads the API base URL from the environment variable NEXT_PUBLIC_API_URL.
 * The server-side API contract (docs/03-api-design.md) is served by the
 * separate KrishiHaat-Server repository on `http://localhost:5000` in dev.
 *
 * No Gemini API keys are stored on the client — they live only in the
 * server `.env`.
 */

import { AUTH_UNAUTHORIZED_EVENT, clearAuth } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type ApiRequestInit = Omit<RequestInit, "body" | "headers"> & {
  body?: unknown;
  headers?: Record<string, string>;
  /** Send credentials (e.g. the session cookie) with the request. Default: "omit". */
  credentials?: RequestCredentials;
};

async function getToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    const token = localStorage.getItem("kh_token");
    return token || null;
  } catch {
    return null;
  }
}

export async function apiRequest<T = unknown>(
  path: string,
  init: ApiRequestInit = {}
): Promise<T> {
  const url = `${API_URL}${path}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers || {}),
  };

  const token = await getToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...init,
    headers,
    credentials: init.credentials ?? "omit",
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });

  if (response.status === 401) {
    // The app JWT expired or was rejected: clear stored credentials and notify
    // AuthProvider so React state also clears and the user is sent to /login.
    clearAuth();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
    }
    throw new Error("Your session has expired. Please log in again.");
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as {
      message?: string;
    };
    throw new Error(body.message || `Request failed with status ${response.status}`);
  }

  // 204 No Content
  if (response.status === 204) {
    return undefined as unknown as T;
  }

  return (await response.json()) as T;
}

export { API_URL };
