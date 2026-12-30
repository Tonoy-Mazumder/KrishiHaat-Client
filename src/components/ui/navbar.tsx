"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth, getDashboardRoute } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";

/**
 * Responsive Navbar component.
 * - Shows Home / Batches / AI Assistant / Dashboard links when logged in.
 * - Shows Login / Register when logged out.
 * - Uses auth-provider for role-based visibility.
 */
export function Navbar() {
  const { user, isLoading, signOut } = useAuth();
  const pathname = usePathname();

  // Active link styling helper
  const isActive = (path: string) => pathname === path;

  // Base nav link classes with active state
  const navLink = (active: boolean) =>
    `px-3 py-2 text-sm font-medium rounded-md transition-colors ${
      active
        ? "text-[#2d6a4f] bg-[#e8f3ec]"
        : "text-zinc-600 hover:text-[#1b4332] dark:text-zinc-400 dark:hover:text-white"
    }`;

  if (isLoading) {
    // During initial auth hydration, show minimal placeholder.
    return (
      <nav className="border-b border-zinc-200 bg-white dark:bg-zinc-950 py-3">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-black dark:text-white">
              KrishiHaat
            </h2>
          </div>
          <div>{isLoading ? "Loading" : ""}</div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="border-b border-zinc-200 bg-white dark:bg-zinc-950 py-3">
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2"
        >
          <span className="text-xl font-bold text-[#1b4332] dark:text-white tracking-tight">
            KrishiHaat
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden md:flex items-center gap-1">
          <Link
            href="/"
            className={navLink(isActive("/"))}
          >
            Home
          </Link>
          <Link
            href="/batches"
            className={navLink(isActive("/batches"))}
          >
            Batches
          </Link>
          {user?.role !== "user" && (
            <Link
              href="/ai"
              className={navLink(isActive("/ai"))}
            >
              Harvest Assistant
            </Link>
          )}
          {user && (
            <Link
              href={getDashboardRoute(user.role)}
              className={navLink(isActive(getDashboardRoute(user.role)))}
            >
              Dashboard
            </Link>
          )}
          {user && (
            <Link
              href="/profile"
              className={navLink(isActive("/profile"))}
            >
              Profile
            </Link>
          )}
          {user?.role === "user" && (
            <Link
              href="/ai"
              className={navLink(isActive("/ai"))}
            >
              Harvest Assistant
            </Link>
          )}
        </div>

        {/* Auth links */}
        {user ? (
          <div className="flex items-center gap-3">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              {user.name || user.email}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={signOut}
              className="text-sm text-zinc-500 dark:text-zinc-400"
            >
              Logout
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <Link
              href="/login"
              className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${navLink(isActive("/login"))}`}
            >
              Login
            </Link>
            <Link
              href="/register"
              className="px-3 py-2 text-sm font-medium rounded-md text-[#2d6a4f] bg-[#e8f3ec] transition-colors"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
