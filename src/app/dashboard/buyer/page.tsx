"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import { Loader2, Package, Clock, CheckCircle2, Truck } from "lucide-react";
import { StatCard } from "@/components/ui/card";

interface Order {
  _id: string;
  batchTitle: string;
  cropName: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
}

export default function BuyerDashboard() {
  const { user, isLoading, signOut } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== "user") return;
    (async () => {
      try {
        const res = await apiRequest<{data:{orders:Order[]}}>("/api/orders/my?page=1&limit=50");
        setOrders(res?.data?.orders || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, [user]);

  if (isLoading) return <main className="p-8">Loading...</main>;
  if (!user) return null;

  return (
    <DashboardShell user={user} onSignOut={signOut}>
      <h1 className="text-2xl font-heading font-semibold text-primary mb-6">Buyer Dashboard</h1>
      
      {loading ? <div className="flex items-center gap-2"><Loader2 className="animate-spin" /> Loading...</div> : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total Orders" value={orders.length} icon={<Package size={16}/>} />
            <StatCard label="Pending" value={orders.filter(o => o.status === "pending").length} icon={<Clock size={16}/>} />
            <StatCard label="Confirmed" value={orders.filter(o => o.status === "confirmed").length} icon={<CheckCircle2 size={16}/>} />
            <StatCard label="Delivered" value={orders.filter(o => o.status === "delivered").length} icon={<Truck size={16}/>} />
          </div>

          <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest overflow-hidden">
            <div className="p-4 border-b border-outline-variant/60">
              <h2 className="font-heading font-semibold">My Orders</h2>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-surface-container-low text-on-surface-variant">
                <tr>
                  <th className="p-3 text-left">Batch</th>
                  <th className="p-3 text-left">Amount</th>
                  <th className="p-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o._id} className="border-t border-outline-variant/60">
                    <td className="p-3">{o.batchTitle}</td>
                    <td className="p-3 font-semibold">৳{o.totalAmount}</td>
                    <td className="p-3"><span className="px-2 py-1 rounded bg-secondary-container text-xs">{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
