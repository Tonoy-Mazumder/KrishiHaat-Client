"use client";

import { Button } from "@/components/ui/button";
import { DashboardShell } from "@/components/dashboard-shell";
import { useAuth } from "@/components/auth-provider";

export default function BuyerDashboard() {
  const { user, isLoading, signOut } = useAuth();

  if (isLoading) {
    return <main className="p-8">Loading...</main>;
  }

  if (!user || user.role !== "user") {
    // AuthProvider will redirect to /login if unauthenticated.
    return <main className="p-8">Checking session...</main>;
  }

  return (
    <DashboardShell user={user} onSignOut={signOut}>
      <h1 className="text-2xl font-bold text-black dark:text-white">
        Buyer Dashboard
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Place orders, track your purchases, and pay online.
      </p>
      <div className="mt-6 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          More buyer features (batches, orders, payments) are coming in later steps.
        </p>
      </div>
    </DashboardShell>
  );
}
