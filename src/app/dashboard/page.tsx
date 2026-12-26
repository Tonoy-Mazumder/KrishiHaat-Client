"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth, getDashboardRoute } from "@/components/auth-provider";

export default function DashboardIndex() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || !user) return;
    router.replace(getDashboardRoute(user.role));
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return <main className="p-8">Loading...</main>;
  }

  return <main className="p-8">Redirecting to dashboard...</main>;
}
