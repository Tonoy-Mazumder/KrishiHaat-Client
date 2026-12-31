/**
 * Authentication helpers for KrishiHaat client.
 *
 * Uses the existing backend APIs (see docs/03-api-design.md):
 *   POST /api/auth/sign-up/email   (BetterAuth, sets session cookie)
 *   POST /api/auth/sign-in/email   (BetterAuth, sets session cookie)
 *   POST /api/auth/sign-out        (BetterAuth, clears session cookie)
 *   POST /api/users/jwt            (requires session cookie, returns app JWT)
 *
 * The app JWT (15-minute expiry) is stored in localStorage under `kh_token`.
 * The safe user profile is stored under `kh_user`.
 *
 * The session cookie belongs to the backend (localhost:5000) and is sent
 * automatically by the browser on credentialed requests, so the Better Auth
 * and /api/users/jwt calls MUST use `credentials: "include"`.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type UserRole = "user" | "operator" | "admin";

/** Safe user profile returned by POST /api/users/jwt (no password/session data). */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  phone?: string | null;
  district?: string | null;
  address?: string | null;
  farmName?: string | null;
  isVerified: boolean;
}

const TOKEN_KEY = "kh_token";
const USER_KEY = "kh_user";

/**
 * Browser event dispatched when an API call returns 401. AuthProvider listens
 * for it to clear React state and redirect to login without a circular import.
 */
export const AUTH_UNAUTHORIZED_EVENT = "kh:unauthorized";

/** Returns the stored app JWT, or null if missing/unreadable. SSR-safe. */
export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

/** Returns the stored safe user profile, or null if missing/unreadable. SSR-safe. */
export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

/** Stores the app JWT and safe user profile after a successful login/register. */
export function setAuth(token: string, user: AuthUser): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // Storage may be unavailable (e.g. private mode); ignore silently.
  }
}

/** Removes the stored JWT and user profile. */
export function clearAuth(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    // Ignore storage errors.
  }
}

/**
 * Reads the JWT expiry timestamp (seconds since epoch) without verifying it.
 * Returns null when the token cannot be decoded or has no expiry.
 */
export function getJwtExpiry(token: string): number | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const payload = JSON.parse(atob(parts[1])) as { exp?: number };
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
}

/** True when the token is missing or has expired (or cannot be decoded). */
export function isTokenExpired(token: string | null): boolean {
  if (!token) return true;
  const expiry = getJwtExpiry(token);
  if (expiry === null) return true;
  return Date.now() / 1000 >= expiry;
}

/** True when a stored token exists and has not expired. SSR-safe. */
export function isAuthenticated(): boolean {
  const token = getToken();
  if (!token || typeof window === "undefined") return false;
  return !isTokenExpired(token);
}

/** Converts a non-ok fetch response into an Error using the server's message. */
async function readError(response: Response): Promise<Error> {
  const body = (await response.json().catch(() => ({}))) as { message?: string };
  return new Error(body.message || `Request failed with status ${response.status}`);
}

/**
 * Calls a BetterAuth endpoint. Sends the session cookie via `credentials: "include"`.
 * Returns the raw response JSON so callers can extract the session cookie/token.
 */
async function callBetterAuth(
  path: string,
  body: Record<string, unknown>
): Promise<{ token?: string; user?: unknown }> {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw await readError(response);
  }

  return (await response.json()) as { token?: string; user?: unknown };
}

/**
 * Exchanges the active BetterAuth session cookie for an application JWT.
 * Returns the safe user profile from the backend.
 */
export async function fetchAppJwt(): Promise<{ token: string; user: AuthUser }> {
  const response = await fetch(`${API_URL}/api/users/jwt`, {
    method: "POST",
    credentials: "include",
  });

  if (!response.ok) {
    throw await readError(response);
  }

  const data = (await response.json()) as {
    success?: boolean;
    data?: { token?: string; user?: AuthUser };
  };

  const token = data.data?.token;
  const user = data.data?.user;
  if (!token || !user) {
    throw new Error("Unexpected response from JWT endpoint.");
  }
  return { token, user };
}

/**
 * Signs up (or logs in) and then exchanges the session for an app JWT.
 * Stores both and returns the safe user profile.
 */
async function completeAuth(
  authPath: string,
  body: Record<string, unknown>
): Promise<AuthUser> {
  await callBetterAuth(authPath, body);
  const { token, user } = await fetchAppJwt();
  setAuth(token, user);
  return user;
}

/** Registers a new user (user or operator) and returns the safe user profile. */
export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  district?: string;
  farmName?: string;
  accountType: UserRole;
}): Promise<AuthUser> {
  // The backend only accepts 'user' or 'operator'; anything else becomes 'user'.
  const role: UserRole = input.accountType === "operator" ? "operator" : "user";

  return completeAuth("/api/auth/sign-up/email", {
    name: input.name,
    email: input.email,
    password: input.password,
    phone: input.phone,
    district: input.district,
    farmName: input.farmName,
    role,
  });
}

/** Logs in an existing user and returns the safe user profile. */
export async function loginUser(
  email: string,
  password: string
): Promise<AuthUser> {
  return completeAuth("/api/auth/sign-in/email", { email, password });
}

/**
 * Logs out: calls BetterAuth sign-out (clears the session cookie) and removes
 * the stored app JWT/user from localStorage. Always clears local state.
 */
export async function logoutUser(): Promise<void> {
  try {
    await fetch(`${API_URL}/api/auth/sign-out`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // Ignore network errors; we still clear local state below.
  } finally {
    clearAuth();
  }
}
