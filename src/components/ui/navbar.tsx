"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Leaf, LogOut, Menu, User, X } from "lucide-react";
import { useAuth, getDashboardRoute } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";

export function Navbar() {
  const { user, isLoading, signOut } = useAuth();
  const pathname = usePathname();

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const closeMenus = () => {
    setIsProfileMenuOpen(false);
    setIsMobileMenuOpen(false);
  };

  // Close the profile dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    if (!isProfileMenuOpen) return;

    function handleMouseDown(event: MouseEvent) {
      if (
        profileMenuRef.current &&
        event.target instanceof Node &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setIsProfileMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsProfileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProfileMenuOpen]);

  const isActive = (path: string) => {
    if (path === "/") return pathname === path;
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  const navLink = (active: boolean) =>
    `px-3 py-2 text-sm font-medium rounded-md transition-colors ${
      active
        ? "text-primary bg-muted"
        : "text-muted-foreground hover:text-primary hover:bg-muted"
    }`;

  const handleLogout = () => {
    closeMenus();
    void signOut();
  };

  const publicLinks = [
    { label: "Home", href: "/" },
    { label: "Batches", href: "/batches" },
    { label: "AI Assistant", href: "/ai" },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex h-16 items-center justify-between gap-3">
        {/* Brand */}
        <Link
          href="/"
          onClick={closeMenus}
          className="flex items-center gap-2 text-xl font-heading font-semibold text-primary tracking-tight"
        >
          <Leaf className="h-5 w-5" />
          <span>KrishiHaat</span>
        </Link>

        {/* Desktop navigation links */}
        <div className="hidden md:flex items-center gap-1">
          {publicLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenus}
              className={navLink(isActive(link.href))}
            >
              {link.label}
            </Link>
          ))}
          {user && (
            <Link
              href={getDashboardRoute(user.role)}
              onClick={closeMenus}
              className={navLink(isActive(getDashboardRoute(user.role)))}
            >
              Dashboard
            </Link>
          )}
        </div>

        {/* Desktop right section */}
        <div className="hidden md:flex items-center gap-3">
          {isLoading ? (
            <span className="text-sm text-muted-foreground">Loading...</span>
          ) : user ? (
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={isProfileMenuOpen}
                aria-label="Open account menu"
                onClick={() => setIsProfileMenuOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full p-0.5 transition-colors hover:bg-muted"
              >
                <UserAvatar name={user.name} image={user.image} size={36} />
              </button>

              {isProfileMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-lg border border-border bg-card p-3 shadow-lg"
                >
                  <div className="border-b border-border pb-3">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.name || user.email}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                    <span className="mt-1.5 inline-block rounded-full bg-muted px-2 py-0.5 text-xs font-medium capitalize text-muted-foreground">
                      {user.role}
                    </span>
                  </div>

                  <div className="mt-2 space-y-1">
                    <Link
                      href={getDashboardRoute(user.role)}
                      role="menuitem"
                      onClick={closeMenus}
                      className="flex items-center gap-2 rounded-md px-2 py-2 text-sm text-foreground hover:bg-muted"
                    >
                      <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      role="menuitem"
                      onClick={closeMenus}
                      className="flex items-center gap-2 rounded-md px-2 py-2 text-sm text-foreground hover:bg-muted"
                    >
                      <User className="h-4 w-4 text-muted-foreground" />
                      Profile
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-destructive hover:bg-muted"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile hamburger button */}
        <button
          type="button"
          aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMobileMenuOpen}
          onClick={() => setIsMobileMenuOpen((open) => !open)}
          className="rounded-md p-2 text-foreground hover:bg-muted md:hidden"
        >
          {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu panel */}
      {isMobileMenuOpen && (
        <div className="border-t border-border bg-card px-4 py-3 space-y-1 md:hidden">
          {publicLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenus}
              className={`block ${navLink(isActive(link.href))}`}
            >
              {link.label}
            </Link>
          ))}

          {user && (
            <>
              <Link
                href={getDashboardRoute(user.role)}
                onClick={closeMenus}
                className={`block ${navLink(isActive(getDashboardRoute(user.role)))}`}
              >
                Dashboard
              </Link>
              <Link
                href="/dashboard/profile"
                onClick={closeMenus}
                className={`block ${navLink(isActive("/dashboard/profile"))}`}
              >
                Profile
              </Link>

              <div className="mt-3 flex items-center gap-3 border-t border-border pt-3">
                <UserAvatar name={user.name} image={user.image} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {user.name || user.email}
                  </p>
                  <span className="text-xs capitalize text-muted-foreground">
                    {user.role}
                  </span>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="mt-2 w-full"
              >
                Logout
              </Button>
            </>
          )}

          {!user && !isLoading && (
            <div className="flex items-center gap-2 pt-2">
              <Button variant="outline" size="sm" asChild className="flex-1">
                <Link href="/login" onClick={closeMenus}>
                  Login
                </Link>
              </Button>
              <Button size="sm" asChild className="flex-1">
                <Link href="/register" onClick={closeMenus}>
                  Register
                </Link>
              </Button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
