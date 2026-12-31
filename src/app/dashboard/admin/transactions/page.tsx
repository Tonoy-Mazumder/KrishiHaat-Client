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

export default function AdminTransactionsPage() {
  const { user, isLoading } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [totalValidRevenue, setTotalValidRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    (async () => {
      try {
        const res = await apiRequest<{ success: boolean; data: { payments: Payment[]; total: number; page: number; totalPages: number; totalValidRevenue: number } }>(
          `/api/admin/payments?page=${page}&limit=50${statusFilter ? `&status=${statusFilter}` : ""}`
        );
        setPayments(res?.data?.payments || []);
        setTotalValidRevenue(res?.data?.totalValidRevenue ?? 0);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message || "Failed to load transactions");
      } finally {
        setLoading(false);
      }
    })();
  }, [user, page, statusFilter]);

  if (isLoading) return <div className="p-8">Loading...</div>;
  if (!user || user.role !== "admin") return <div className="p-8">Redirecting to your dashboard...</div>;

  return (
    <>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-primary">Transactions</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          All payment records with status filter and total valid revenue.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-2 p-8 text-on-surface-variant">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading transactions...</span>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm flex items-center gap-2 mb-6">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-[#e8f3ec] p-4 mb-6">
            <p className="text-sm text-on-surface-variant">
              Total Valid Revenue (BDT): <span className="font-bold text-primary">{totalValidRevenue.toFixed(2)}</span>
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#e8f3ec] overflow-hidden mb-6">
            <div className="bg-surface-container-low p-3 flex items-center gap-2 text-sm">
              <span className="font-medium text-primary">Status</span>
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                className="rounded-lg border border-zinc-300 px-2 py-1 text-xs"
              >
                <option value="">All</option>
                <option value="VALID">VALID</option>
                <option value="FAILED">FAILED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-surface-container-low">
                <tr>
                  <th className="text-left p-3 text-primary">Transaction</th>
                  <th className="text-left p-3 text-primary">Buyer</th>
                  <th className="text-left p-3 text-primary">Crop</th>
                  <th className="text-left p-3 text-primary">Amount</th>
                  <th className="text-left p-3 text-primary">Gateway</th>
                  <th className="text-left p-3 text-primary">Status</th>
                  <th className="text-left p-3 text-primary">Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p._id} className="border-t border-[#e8f3ec]">
                    <td className="p-3 font-mono text-xs">{p.tranId}</td>
                    <td className="p-3 text-xs">{p.buyerEmail}</td>
                    <td className="p-3">{p.cropName}</td>
                    <td className="p-3 font-semibold text-secondary">৳{p.amount}</td>
                    <td className="p-3">{p.gateway}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${p.status === "VALID" ? "bg-green-100 text-green-800" : p.status === "FAILED" ? "bg-red-100 text-red-800" : "bg-gray-100 text-gray-800"}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="p-3 text-xs">{new Date(p.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {payments.length === 0 && (
              <div className="p-6 text-center text-on-surface-variant">No transactions.</div>
            )}
          </div>
        </>
      )}
    </>
  );
}
