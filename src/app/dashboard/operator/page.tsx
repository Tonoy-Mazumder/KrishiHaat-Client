"use client";

import { Button } from "@/components/ui/button";
import { DashboardShell } from "@/components/dashboard-shell";
import { useAuth } from "@/components/auth-provider";

export default function OperatorDashboard() {
  const { user, isLoading, signOut } = useAuth();

  if (isLoading) {
    return <main className="p-8">Loading...</main>;
  }

  if (!user || user.role !== "operator") {
    return <main className="p-8">Checking session...</main>;
  }

  return (
    <DashboardShell user={user} onSignOut={signOut}>
      <h1 className="text-2xl font-bold text-black dark:text-white">
        Operator Dashboard
      </h1>
      {!user.isVerified ? (
        <p className="mt-2 rounded-lg bg-yellow-50 px-3 py-2 text-sm text-yellow-800 dark:bg-yellow-950/40 dark:text-yellow-300">
          Your account awaits admin verification. Batch management stays blocked
          until an admin verifies you.
        </p>
      ) : (
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Create and manage harvest batches.
        </p>
      )}
      <div className="mt-6 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          More operator features are coming in later steps.
        </p>
      </div>
    </DashboardShell>
  );
}
