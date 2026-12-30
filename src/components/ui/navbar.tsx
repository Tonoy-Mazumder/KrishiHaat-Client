"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth, getDashboardRoute } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { user, isLoading, signOut } = useAuth();
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  const navLink = (active: boolean) =>
    `px-3 py-2 text-sm font-medium rounded-md transition-colors ${
      active
        ? "text-primary bg-surface-container-low"
        : "text-on-surface-variant hover:text-primary"
    }`;

  if (isLoading) {
    return (
      <nav className="border-b border-outline-variant bg-surface-container-lowest py-3">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <span className="text-xl font-heading font-semibold text-primary">KrishiHaat</span>
          <div className="text-sm text-on-surface-variant">Loading...</div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="border-b border-outline-variant bg-surface-container-lowest py-3">
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-heading font-semibold text-primary tracking-tight">
            KrishiHaat
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          <Link href="/" className={navLink(isActive("/"))}>Home</Link>
          <Link href="/batches" className={navLink(isActive("/batches"))}>Batches</Link>
          {user && (
            <Link href={getDashboardRoute(user.role)} className={navLink(isActive(getDashboardRoute(user.role)))}>
              Dashboard
            </Link>
          )}
          {user && (
            <Link href="/profile" className={navLink(isActive("/profile"))}>Profile</Link>
          )}
          {user?.role === "user" && (
            <Link href="/ai" className={navLink(isActive("/ai"))}>Harvest Assistant</Link>
          )}
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            <span className="text-sm text-on-surface-variant">{user.name || user.email}</span>
            <Button variant="ghost" size="sm" onClick={signOut} className="text-on-surface-variant">
              Logout
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <Link href="/login" className={navLink(isActive("/login"))}>Login</Link>
            <Link
              href="/register"
              className="px-3 py-2 text-sm font-medium rounded-md text-primary bg-surface-container-low transition-colors"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}