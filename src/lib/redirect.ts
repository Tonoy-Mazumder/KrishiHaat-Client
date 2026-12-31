/**
 * Route and post-login redirect helpers shared by AuthProvider, Navbar,
 * Login and Register. Pure functions with no React dependencies.
 */

import type { UserRole } from "./auth";

/** Maps a role to its canonical dashboard route (docs/00 L231, L274, L280). */
export function getDashboardRoute(role: UserRole): string {
  switch (role) {
    case "operator":
      return "/dashboard/operator";
    case "admin":
      return "/dashboard/admin";
    default:
      return "/dashboard/user";
  }
}

export interface RouteRule {
  /** Whether the route requires a logged-in user. */
  isProtected: boolean;
  /** Roles allowed on this route, or null when any logged-in role is allowed. */
  roles: UserRole[] | null;
}

/**
 * Returns the access rule for a pathname (without query string).
 * Public pages and unknown routes (404) are public; dashboard routes and
 * User payment result pages are protected (docs/00 L223-L237, L230, L231).
 */
export function getRouteRule(pathname: string): RouteRule {
  // Payment result pages: access is User (docs/00 L230).
  if (
    pathname === "/payment/success" ||
    pathname === "/payment/fail" ||
    pathname === "/payment/cancel"
  ) {
    return { isProtected: true, roles: ["user"] };
  }

  // Short User Dashboard aliases listed in docs/00 L231 (redirect pages).
  if (pathname === "/orders" || pathname === "/payments") {
    return { isProtected: true, roles: ["user"] };
  }

  // Protect every dashboard route (docs/00 L237).
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    if (
      pathname === "/dashboard/operator" ||
      pathname.startsWith("/dashboard/operator/")
    ) {
      return { isProtected: true, roles: ["operator"] };
    }
    if (
      pathname === "/dashboard/admin" ||
      pathname.startsWith("/dashboard/admin/")
    ) {
      return { isProtected: true, roles: ["admin"] };
    }
    if (
      pathname === "/dashboard/user" ||
      pathname.startsWith("/dashboard/user/") ||
      pathname === "/dashboard/buyer"
    ) {
      return { isProtected: true, roles: ["user"] };
    }

    // /dashboard and /dashboard/profile are open to all logged-in roles.
    return { isProtected: true, roles: null };
  }

  // Everything else (/, /batches, /ai, /login, /register, unknown URLs) is public.
  return { isProtected: false, roles: null };
}

/** True when the pathname requires authentication. */
export function isProtectedPath(pathname: string): boolean {
  return getRouteRule(pathname).isProtected;
}

/**
 * Resolves a safe post-login destination for a user role.
 * - Only relative same-origin paths starting with a single "/" are allowed.
 * - /login and /register are never valid post-login targets.
 * - If the target belongs to another role, falls back to the user's dashboard.
 */
export function resolvePostLoginUrl(
  returnUrl: string | null | undefined,
  role: UserRole
): string {
  const dashboardUrl = getDashboardRoute(role);

  if (!returnUrl || !returnUrl.startsWith("/") || returnUrl.startsWith("//")) {
    return dashboardUrl;
  }

  // Reject backslashes that some browsers normalize into "//".
  if (returnUrl.includes("\\")) {
    return dashboardUrl;
  }

  try {
    const parsed = new URL(returnUrl, "http://localhost");
    if (parsed.origin !== "http://localhost") {
      return dashboardUrl;
    }

    const pathname = parsed.pathname;
    if (pathname === "/login" || pathname === "/register") {
      return dashboardUrl;
    }

    const roles = getRouteRule(pathname).roles;
    if (roles && !roles.includes(role)) {
      return dashboardUrl;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return dashboardUrl;
  }
}
