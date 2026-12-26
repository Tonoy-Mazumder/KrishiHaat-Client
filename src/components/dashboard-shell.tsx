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
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-black">
      <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold text-black dark:text-white">KrishiHaat</span>
          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            {user.role}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-zinc-600 dark:text-zinc-400">{user.email}</span>
          <Button
            variant="outline"
            onClick={() => {
              void onSignOut();
            }}
          >
            Log out
          </Button>
        </div>
      </header>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
