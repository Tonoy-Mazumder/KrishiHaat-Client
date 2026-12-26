"use client";

import { Button } from "@/components/ui/button";
import { DashboardShell } from "@/components/dashboard-shell";
import { useAuth } from "@/components/auth-provider";

export default function AdminDashboard() {
  const { user, isLoading, signOut } = useAuth();

  if (isLoading) {
    return <main className="p-8">Loading...</main>;
  }

  if (!user || user.role !== "admin") {
    return <main className="p-8">Checking session...</main>;
  }

  return (
    <DashboardShell user={user} onSignOut={signOut}>
      <h1 className="text-2xl font-bold text-black dark:text-white">Admin Dashboard</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Platform administration, user/operator verification, and analytics.
      </p>
      <div className="mt-6 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          More admin features are coming in later steps.
        </p>
      </div>
    </DashboardShell>
  );
}
