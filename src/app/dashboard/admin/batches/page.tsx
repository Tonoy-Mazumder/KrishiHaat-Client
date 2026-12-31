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
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-primary">All Batches</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Read-only listing of all harvest batches across operators.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-2 p-8 text-on-surface-variant">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading batches...</span>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm flex items-center gap-2 mb-6">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden mb-6">
          <div className="bg-muted p-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm overflow-x-auto">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="font-medium text-foreground">Status</span>
              <select
                value={batchStatusFilter}
                onChange={(e) => { setBatchStatusFilter(e.target.value); setBatchPage(1); }}
                className="rounded-md border border-input bg-background px-2 py-1 text-xs"
              >
                <option value="">All</option>
                {STATUS_FILTERS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  <th className="text-left p-3 font-medium">Title / Crop</th>
                  <th className="text-left p-3 font-medium">Operator</th>
                  <th className="text-left p-3 font-medium">Price</th>
                  <th className="text-left p-3 font-medium">Inventory</th>
                  <th className="text-left p-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {batches.map((b) => (
                  <tr key={b._id} className="hover:bg-muted/50">
                    <td className="p-3">
                      <div className="font-medium text-foreground">{b.title}</div>
                      <div className="text-xs text-muted-foreground">{b.cropName}</div>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{b.operatorEmail}</td>
                    <td className="p-3 font-semibold text-foreground">৳{b.pricePerKg}/kg</td>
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
          </div>
          {batches.length === 0 && (
            <div className="p-6 text-center text-on-surface-variant">No batches.</div>
          )}
        </div>
      )}
    </>
  );
}
