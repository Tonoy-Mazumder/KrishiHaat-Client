"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Loader2, Package, Clock, CheckCircle2, Truck, XCircle, AlertCircle } from "lucide-react";

interface Order {
  _id: string;
  batchTitle: string;
  cropName: string;
  image: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  tranId: string;
  harvestDate: string;
  createdAt: string;
}

interface Payment {
  _id: string;
  tranId: string;
  amount: number;
  gateway: string;
  status: string;
  paymentMethod?: string;
  createdAt: string;
  batchTitle?: string;
  cropName?: string;
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-green-100 text-green-800",
  dispatched: "bg-blue-100 text-blue-800",
  delivered: "bg-emerald-100 text-emerald-800",
  failed: "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-800",
};

const PAYMENT_COLORS: Record<string, string> = {
  VALID: "bg-green-100 text-green-800",
  FAILED: "bg-red-100 text-red-800",
  CANCELLED: "bg-gray-100 text-gray-800",
};

export default function BuyerDashboard() {
  const { user, isLoading, signOut } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || user.role !== "user") return;
    (async () => {
      try {
        const [ordersRes, paymentsRes] = await Promise.all([
          apiRequest<{ success: boolean; data: { orders: Order[]; total: number; page: number; totalPages: number } }>(
            "/api/orders/my?page=1&limit=50"
          ),
          apiRequest<{ success: boolean; data: { payments: Payment[]; total: number; page: number; totalPages: number } }>(
            "/api/payments/my?page=1&limit=50"
          ),
        ]);
        setOrders(ordersRes?.data?.orders || []);
        setPayments(paymentsRes?.data?.payments || []);
      } catch (err: any) {
        setError(err?.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  if (isLoading) return <main className="p-8">Loading...</main>;
  if (!user || user.role !== "user") return <main className="p-8">Checking session...</main>;

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const confirmedOrders = orders.filter((o) => o.status === "confirmed" || o.status === "dispatched").length;
  const deliveredOrders = orders.filter((o) => o.status === "delivered").length;
  const totalSpent = orders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  return (
    <DashboardShell user={user} onSignOut={signOut}>
      <h1 className="text-2xl font-bold text-[#1b4332] mb-4">Buyer Dashboard</h1>

      {loading ? (
        <div className="flex items-center gap-2 text-[#40916c]">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading your data...
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            {[
              { label: "Total Orders", value: totalOrders, icon: Package },
              { label: "Pending", value: pendingOrders, icon: Clock },
              { label: "Confirmed", value: confirmedOrders, icon: CheckCircle2 },
              { label: "Delivered", value: deliveredOrders, icon: Truck },
              { label: "Total Spent (BDT)", value: totalSpent.toFixed(2), icon: CheckCircle2 },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-2xl p-4 border border-[#e8f3ec] shadow-sm">
                <p className="text-xs text-[#40916c] mb-1">{s.label}</p>
                <p className="text-2xl font-bold text-[#1b4332]">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Orders */}
          <h2 className="text-xl font-bold text-[#1b4332] mb-3">My Orders</h2>
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center text-[#40916c] border border-[#e8f3ec] mb-6">
              No orders yet.{" "}
              <Link href="/batches" className="text-[#2d6a4f] font-semibold hover:underline">
                Browse batches
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#e8f3ec] overflow-hidden mb-6">
              <table className="w-full text-sm">
                <thead className="bg-[#e8f3ec]">
                  <tr>
                    <th className="text-left p-3 text-[#1b4332]">Batch / Crop</th>
                    <th className="text-left p-3 text-[#1b4332]">Qty</th>
                    <th className="text-left p-3 text-[#1b4332]">Amount</th>
                    <th className="text-left p-3 text-[#1b4332]">Order Status</th>
                    <th className="text-left p-3 text-[#1b4332]">Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o._id} className="border-t border-[#e8f3ec]">
                      <td className="p-3">
                        <div className="font-medium text-[#1b4332]">{o.batchTitle}</div>
                        <div className="text-xs text-[#40916c]">{o.cropName}</div>
                      </td>
                      <td className="p-3">{o.quantityKg} kg</td>
                      <td className="p-3 font-semibold text-[#2d6a4f]">৳{o.totalAmount}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[o.status] || "bg-gray-100"}`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${o.paymentStatus === "paid" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                          {o.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Payments */}
          <h2 className="text-xl font-bold text-[#1b4332] mb-3">Payment History</h2>
          {payments.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center text-[#40916c] border border-[#e8f3ec]">
              No payments yet.
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#e8f3ec] overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-[#e8f3ec]">
                  <tr>
                    <th className="text-left p-3 text-[#1b4332]">Transaction</th>
                    <th className="text-left p-3 text-[#1b4332]">Batch / Crop</th>
                    <th className="text-left p-3 text-[#1b4332]">Amount</th>
                    <th className="text-left p-3 text-[#1b4332]">Gateway</th>
                    <th className="text-left p-3 text-[#1b4332]">Status</th>
                    <th className="text-left p-3 text-[#1b4332]">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p._id} className="border-t border-[#e8f3ec]">
                      <td className="p-3 font-mono text-xs">{p.tranId}</td>
                      <td className="p-3">
                        <div className="font-medium text-[#1b4332]">{p.batchTitle}</div>
                        <div className="text-xs text-[#40916c]">{p.cropName}</div>
                      </td>
                      <td className="p-3 font-semibold text-[#2d6a4f]">৳{p.amount}</td>
                      <td className="p-3">{p.gateway}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${PAYMENT_COLORS[p.status] || "bg-gray-100"}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-3 text-xs">{new Date(p.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}
