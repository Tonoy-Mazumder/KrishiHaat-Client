"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import { Loader2 } from "lucide-react";

interface Payment {
  _id: string;
  tranId: string;
  amount: number;
  gateway: string;
  status: string;
  buyerEmail?: string;
  cropName?: string;
  createdAt: string;
}

interface AdminStats {
  totalUsers: number;
  totalBuyers: number;
  totalOperators: number;
  pendingVerification: number;
  totalBatches: number;
  totalOrders: number;
  totalValidRevenue: number;
}

export default function AdminOverviewPage() {
  const { user, isLoading } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    (async () => {
      try {
        const [statsRes, paymentsRes] = await Promise.all([
          apiRequest<{ success: boolean; data: AdminStats }>("/api/admin/stats"),
          apiRequest<{ success: boolean; data: { payments: Payment[]; total: number; totalValidRevenue: number } }>(
            "/api/admin/payments?page=1&limit=50"
          ),
        ]);
        setStats(statsRes?.data || null);
        setPayments(paymentsRes?.data?.payments || []);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message || "Failed to load admin data");
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  if (isLoading) return <div className="p-8">Loading...</div>;
  if (!user || user.role !== "admin") return <div className="p-8">Redirecting to your dashboard...</div>;

  const paymentStatusCounts = payments.reduce<Record<string, number>>((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-primary">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Platform overview, statistics, and recent payment activity.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-2 p-8 text-on-surface-variant">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading dashboard data...</span>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm flex items-center gap-2 mb-6">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Total Users", value: stats?.totalUsers ?? 0 },
              { label: "Buyers", value: stats?.totalBuyers ?? 0 },
              { label: "Operators", value: stats?.totalOperators ?? 0 },
              { label: "Pending Verification", value: stats?.pendingVerification ?? 0 },
              { label: "Total Batches", value: stats?.totalBatches ?? 0 },
              { label: "Total Orders", value: stats?.totalOrders ?? 0 },
              { label: "Total Valid Revenue (BDT)", value: (stats?.totalValidRevenue ?? 0).toFixed(2) },
            ].map((s, i) => (
              <div key={i} className="bg-card rounded-xl p-5 border border-border shadow-sm">
                <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                <p className="text-2xl font-bold text-primary">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Payment status chart */}
          <div className="bg-card rounded-xl border border-border p-6 mb-6">
            <h2 className="text-lg font-bold text-primary mb-4">Payment Status Distribution</h2>
            {payments.length === 0 ? (
              <p className="text-muted-foreground text-sm">No payment data.</p>
            ) : (
              <div className="flex items-end gap-4 h-40 flex-wrap">
                {Object.entries(paymentStatusCounts).map(([status, count]) => {
                  const maxCount = Math.max(...Object.values(paymentStatusCounts));
                  const height = maxCount > 0 ? (count / maxCount) * 100 : 0;
                  const color =
                    status === "VALID" ? "bg-green-500" : status === "FAILED" ? "bg-red-500" : "bg-gray-400";
                  return (
                    <div key={status} className="flex flex-col items-center gap-2 flex-1">
                      <div className="w-full flex items-end justify-center" style={{ height: "120px" }}>
                        <div className={`w-12 rounded-t-lg ${color}`} style={{ height: `${height}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-primary">{status}</span>
                      <span className="text-xs text-on-surface-variant">{count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
