"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, getDashboardRoute } from "@/components/auth-provider";

export default function DashboardIndex() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || !user) return;
    router.replace(getDashboardRoute(user.role));
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return <div className="p-8">Loading...</div>;
  }

  return <div className="p-8">Redirecting to your dashboard...</div>;
}
