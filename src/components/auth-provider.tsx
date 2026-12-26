"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  getStoredUser,
  isTokenExpired,
  logoutUser,
  type AuthUser,
} from "@/lib/auth";

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Re-read stored credentials on mount. The JWT is short-lived (15 min), so
  // if it has expired we treat the session as logged out.
  useEffect(() => {
    const stored = getStoredUser();
    const token = localStorage.getItem("kh_token");
    if (stored && token && !isTokenExpired(token)) {
      setUser(stored);
    } else {
      // Clear any stale credentials.
      localStorage.removeItem("kh_token");
      localStorage.removeItem("kh_user");
      setUser(null);
    }
    setIsLoading(false);
  }, []);

  // Redirect based on authentication state and role.
  useEffect(() => {
    if (isLoading) return;

    const isProtected =
      pathname !== "/" && pathname !== "/login" && pathname !== "/register";

    if (!user) {
      if (isProtected) router.replace("/login");
      return;
    }

    // Authenticated users should not sit on login/register.
    if (pathname === "/login" || pathname === "/register") {
      router.replace("/dashboard");
      return;
    }

    // Role-based dashboard redirect for users landing on /dashboard.
    if (pathname === "/dashboard") {
      const target = getDashboardRoute(user.role);
      router.replace(target);
    }
  }, [user, isLoading, pathname, router]);

  async function signOut(): Promise<void> {
    await logoutUser();
    setUser(null);
    router.replace("/login");
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, signOut }}>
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

/** Maps a role to its dashboard route. */
export function getDashboardRoute(role: AuthUser["role"]): string {
  switch (role) {
    case "operator":
      return "/dashboard/operator";
    case "admin":
      return "/dashboard/admin";
    default:
      return "/dashboard/buyer";
  }
}
