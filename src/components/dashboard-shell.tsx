"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  DollarSign,
  Home,
  LayoutDashboard,
  Leaf,
  Menu,
  Package,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import type { AuthUser } from "@/lib/auth";

type MenuItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
};

/** Builds the role-based sidebar menu using existing implemented routes. */
function getMenuItems(role: AuthUser["role"]): MenuItem[] {
  const items: MenuItem[] = [];

  if (role === "user") {
    items.push(
      { label: "Dashboard", href: "/dashboard/user", icon: LayoutDashboard },
      { label: "My Orders", href: "/dashboard/user/orders", icon: Package },
      { label: "Payments", href: "/dashboard/user/payments", icon: CreditCard }
    );
  } else if (role === "operator") {
    items.push({
      label: "Dashboard",
      href: "/dashboard/operator",
      icon: LayoutDashboard,
    });
  } else if (role === "admin") {
    items.push(
      { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
      { label: "Manage Crops", href: "/dashboard/admin/crops", icon: Package },
      { label: "Manage Users", href: "/dashboard/admin/users", icon: User },
      { label: "All Batches", href: "/dashboard/admin/batches", icon: Package },
      { label: "Transactions", href: "/dashboard/admin/transactions", icon: DollarSign }
    );
  }

  items.push({ label: "Home", href: "/", icon: Home });
  items.push({ label: "Profile", href: "/dashboard/profile", icon: User });

  return items;
}

export function DashboardShell({
  user,
  onSignOut,
  children,
}: {
  user: AuthUser;
  onSignOut: () => Promise<void>;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const menuItems = getMenuItems(user.role);

  const isItemActive = (href: string) => {
    if (href === "/") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Mobile overlay backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar (fixed on all screens; slides in/out on mobile) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-card transition-all duration-200 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 ${isSidebarCollapsed ? "md:w-20" : "md:w-64"}`}
      >
        {/* Sidebar brand */}
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link
            href="/"
            className={`flex items-center gap-2 ${
              isSidebarCollapsed ? "md:justify-center md:w-full" : ""
            }`}
          >
            <Leaf className="h-5 w-5 shrink-0 text-primary" />
            <span
              className={`text-lg font-heading font-semibold text-primary ${
                isSidebarCollapsed ? "md:hidden" : ""
              }`}
            >
              KrishiHaat
            </span>
          </Link>

          {/* Close button for mobile drawer */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close sidebar"
            className="rounded-md p-1 text-muted-foreground hover:bg-muted md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Role-based navigation */}
        <nav
          aria-label="Dashboard navigation"
          className="flex-1 space-y-1 overflow-y-auto p-3"
        >
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isSidebarCollapsed ? "md:justify-center md:px-0" : ""
                } ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-primary"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className={isSidebarCollapsed ? "md:hidden" : ""}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* User profile section in sidebar */}
        <div className="border-t border-border p-3">
          <Link
            href="/dashboard/profile"
            title="View profile"
            className={`flex items-center gap-3 rounded-lg p-2 hover:bg-muted ${
              isSidebarCollapsed ? "md:justify-center md:p-1" : ""
            }`}
          >
            <UserAvatar name={user.name} image={user.image} size={36} />
            <div
              className={`min-w-0 flex-1 ${isSidebarCollapsed ? "md:hidden" : ""}`}
            >
              <p className="truncate text-sm font-medium text-foreground">
                {user.name || user.email}
              </p>
              <span className="inline-block rounded-full bg-muted px-2 py-0.5 text-xs font-medium capitalize text-muted-foreground">
                {user.role}
              </span>
            </div>
          </Link>
        </div>
      </aside>

      {/* Main column with top bar */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          isSidebarCollapsed ? "md:ml-20" : "md:ml-64"
        }`}
      >
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open sidebar"
              className="rounded-md p-2 text-muted-foreground hover:bg-muted md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setIsSidebarCollapsed((prev) => !prev)}
              aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden rounded-md p-2 text-muted-foreground hover:bg-muted md:inline-flex"
            >
              {isSidebarCollapsed ? (
                <ChevronRight className="h-5 w-5" />
              ) : (
                <ChevronLeft className="h-5 w-5" />
              )}
            </button>

            <Link
              href="/"
              className="flex items-center gap-1.5 text-sm font-heading font-semibold text-primary"
            >
              <Leaf className="h-4 w-4 text-primary md:hidden" />
              <span>Home</span>
            </Link>
          </div>

          {/* User photo, name, role and Logout */}
          <div className="flex items-center gap-2 sm:gap-3">
            <UserAvatar name={user.name} image={user.image} size={36} />
            <div className="flex flex-col leading-tight">
              <span className="max-w-[100px] truncate text-xs font-medium text-foreground sm:max-w-[180px] sm:text-sm">
                {user.name || user.email}
              </span>
              <span className="mt-0.5 inline-block w-fit rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium capitalize text-muted-foreground">
                {user.role}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                void onSignOut();
              }}
            >
              Logout
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
