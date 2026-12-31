"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AUTH_UNAUTHORIZED_EVENT,
  clearAuth,
  fetchAppJwt,
  getStoredUser,
  getToken,
  isTokenExpired,
  logoutUser,
  setAuth,
  type AuthUser,
} from "@/lib/auth";
import { getDashboardRoute, getRouteRule, resolvePostLoginUrl } from "@/lib/redirect";

export { getDashboardRoute } from "@/lib/redirect";

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
  setUser: (user: AuthUser | null) => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Restore the session on mount. If the 15-minute app JWT is missing or
  // expired, try to obtain a fresh JWT using the Better Auth session cookie.
  useEffect(() => {
    let cancelled = false;

    async function initializeAuth() {
      try {
        const token = getToken();
        const storedUser = getStoredUser();

        if (token && storedUser && !isTokenExpired(token)) {
          if (!cancelled) {
            setUser(storedUser);
          }
          return;
        }

        try {
          const refreshed = await fetchAppJwt();
          if (!cancelled) {
            setAuth(refreshed.token, refreshed.user);
            setUser(refreshed.user);
          }
        } catch {
          // No valid Better Auth session: clear stale local credentials.
          clearAuth();
          if (!cancelled) {
            setUser(null);
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void initializeAuth();

    return () => {
      cancelled = true;
    };
  }, []);

  // Keep React state in sync when any API request returns 401 (src/lib/api.ts).
  useEffect(() => {
    const handleUnauthorized = () => {
      clearAuth();
      setUser(null);

      // Already on an auth page: clear state without a redirect loop.
      if (pathname === "/login" || pathname === "/register") {
        return;
      }

      // On a protected page, send the user to login and keep their return URL.
      // On public pages, just clear the logged-in UI state.
      if (getRouteRule(pathname).isProtected) {
        const returnUrl = `${pathname}${window.location.search}`;
        router.replace(`/login?returnUrl=${encodeURIComponent(returnUrl)}`);
      }
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, [pathname, router]);

  // Redirect based on authentication state and role.
  useEffect(() => {
    if (isLoading) return;

    const rule = getRouteRule(pathname);

    if (!user) {
      // Logged-out users on protected routes go to /login with returnUrl.
      if (rule.isProtected) {
        const returnUrl = `${pathname}${window.location.search}`;
        router.replace(`/login?returnUrl=${encodeURIComponent(returnUrl)}`);
      }
      return;
    }

    // Logged-in users on /login or /register go to a safe destination.
    if (pathname === "/login" || pathname === "/register") {
      const params = new URLSearchParams(window.location.search);
      const target = resolvePostLoginUrl(params.get("returnUrl"), user.role);
      router.replace(target);
      return;
    }

    // Bare /dashboard goes to the user's own role dashboard.
    if (pathname === "/dashboard") {
      router.replace(getDashboardRoute(user.role));
      return;
    }

    // Cross-role route access goes to the user's own dashboard.
    if (rule.roles && !rule.roles.includes(user.role)) {
      router.replace(getDashboardRoute(user.role));
    }
  }, [user, isLoading, pathname, router]);

  async function signOut(): Promise<void> {
    try {
      await logoutUser();
    } finally {
      clearAuth();
      setUser(null);
      router.replace("/login");
    }
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, signOut, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
