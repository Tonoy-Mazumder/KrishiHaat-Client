"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import { Loader2 } from "lucide-react";

interface Batch {
  _id: string;
  cropName: string;
  title: string;
  operatorEmail: string;
  pricePerKg: number;
  availableKg: number;
  totalKg: number;
  status: string;
}

const STATUS_FILTERS = ["open", "dispatched", "delivered", "cancelled"];

export default function AdminBatchesPage() {
  const { user, isLoading } = useAuth();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [batchStatusFilter, setBatchStatusFilter] = useState("");
  const [batchPage, setBatchPage] = useState(1);

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    (async () => {
      try {
        const res = await apiRequest<{ success: boolean; data: { batches: Batch[]; total: number; page: number; totalPages: number } }>(
          `/api/admin/batches?page=${batchPage}&limit=20&status=${batchStatusFilter}`
        );
        setBatches(res?.data?.batches || []);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message || "Failed to load batches");
      } finally {
        setLoading(false);
      }
    })();
  }, [user, batchPage, batchStatusFilter]);

  if (isLoading) return <div className="p-8">Loading...</div>;
  if (!user || user.role !== "admin") return <div className="p-8">Redirecting to your dashboard...</div>;

  return (
    <>
      <h1 className="text-2xl font-bold text-primary mb-4">All Batches</h1>

      {loading ? (
        <div className="flex items-center gap-2 text-on-surface-variant">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading...
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#e8f3ec] overflow-hidden mb-6">
          <div className="bg-surface-container-low p-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm overflow-x-auto">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="font-medium text-primary">Status</span>
              <select
                value={batchStatusFilter}
                onChange={(e) => { setBatchStatusFilter(e.target.value); setBatchPage(1); }}
                className="rounded-lg border border-zinc-300 px-2 py-1 text-xs"
              >
                <option value="">All</option>
                {STATUS_FILTERS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-surface-container-low">
              <tr>
                <th className="text-left p-3 text-primary">Title / Crop</th>
                <th className="text-left p-3 text-primary">Operator</th>
                <th className="text-left p-3 text-primary">Price</th>
                <th className="text-left p-3 text-primary">Inventory</th>
                <th className="text-left p-3 text-primary">Status</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((b) => (
                <tr key={b._id} className="border-t border-[#e8f3ec]">
                  <td className="p-3">
                    <div className="font-medium text-primary">{b.title}</div>
                    <div className="text-xs text-on-surface-variant">{b.cropName}</div>
                  </td>
                  <td className="p-3 text-xs">{b.operatorEmail}</td>
                  <td className="p-3 font-semibold text-secondary">৳{b.pricePerKg}/kg</td>
                  <td className="p-3">{b.availableKg} / {b.totalKg} kg</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${b.status === "open" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {batches.length === 0 && (
            <div className="p-6 text-center text-on-surface-variant">No batches.</div>
          )}
        </div>
      )}
    </>
  );
}
