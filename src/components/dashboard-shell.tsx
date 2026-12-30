"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { AuthUser } from "@/lib/auth";

export function DashboardShell({
  user,
  onSignOut,
  children,
}: {
  user: AuthUser;
  onSignOut: () => Promise<void>;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between border-b border-outline-variant bg-surface-container-lowest px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="text-lg font-heading font-semibold text-primary">KrishiHaat</span>
          <span className="rounded-full bg-surface-container-low px-2 py-0.5 text-xs font-medium text-on-surface-variant">
            {user.role}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-on-surface-variant">{user.email}</span>
          <Button variant="outline" size="sm" onClick={() => { void onSignOut(); }}>
            Log out
          </Button>
        </div>
      </header>
      <main className="flex-1 p-6 md:p-8">{children}</main>
    </div>
  );
}