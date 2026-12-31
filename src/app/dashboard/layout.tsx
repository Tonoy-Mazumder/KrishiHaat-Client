"use client";

import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { useAuth } from "@/components/auth-provider";

/**
 * Separate layout for all /dashboard/* routes (sidebar + top bar, no public
 * Navbar/Footer). AuthProvider handles redirects for guests and wrong roles.
 */
export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { user, isLoading, signOut } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-2 text-on-surface-variant">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading your dashboard...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-2 text-on-surface-variant">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Redirecting to login...</span>
        </div>
      </div>
    );
  }

  return (
    <DashboardShell user={user} onSignOut={signOut}>
      {children}
    </DashboardShell>
  );
}
