"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Loader2, Users, Package, DollarSign, ShieldCheck, Plus, Trash2, Edit2 } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isVerified: boolean;
  createdAt: string;
  district?: string | null;
}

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

interface Crop {
  _id: string;
  name: string;
  category: string;
  image: string;
  season?: string;
  description?: string;
  isActive: boolean;
}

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

interface AdminStats {
  totalUsers: number;
  totalBuyers: number;
  totalOperators: number;
  pendingVerification: number;
  totalBatches: number;
  totalOrders: number;
  totalValidRevenue: number;
}

const CROP_CATEGORIES = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"];
const STATUS_FILTERS = ["open", "dispatched", "delivered", "cancelled"];

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Admin batch management filters
  const [batchStatusFilter, setBatchStatusFilter] = useState("");
  const [batchCategoryFilter, setBatchCategoryFilter] = useState("");
  const [batchDistrictFilter, setBatchDistrictFilter] = useState("");
  const [batchPage, setBatchPage] = useState(1);

  // Crop form state
  const [showCropForm, setShowCropForm] = useState(false);
  const [editingCrop, setEditingCrop] = useState<Crop | null>(null);
  const [cropForm, setCropForm] = useState({
    name: "",
    category: "Fruit",
    image: "",
    season: "",
    description: "",
    isActive: true,
  });
  const [cropSubmitting, setCropSubmitting] = useState(false);
  const [cropError, setCropError] = useState("");

  const loadData = async () => {
    try {
      const [statsRes, paymentsRes, cropsRes, batchesRes] = await Promise.all([
        apiRequest<{ success: boolean; data: AdminStats }>("/api/admin/stats"),
        apiRequest<{ success: boolean; data: { payments: Payment[]; total: number; totalValidRevenue: number } }>(
          "/api/admin/payments?page=1&limit=50"
        ),
        apiRequest<{ success: boolean; data: { crops: Crop[] } | Crop[] }>("/api/crops"),
        apiRequest<{ success: boolean; data: { batches: Batch[]; total: number; page: number; totalPages: number } }>(
          `/api/admin/batches?page=${batchPage}&limit=20&status=${batchStatusFilter}&category=${batchCategoryFilter}&district=${batchDistrictFilter}`
        ),
      ]);
      setStats(statsRes?.data || null);
      setPayments(paymentsRes?.data?.payments || []);
      const cropsRaw = cropsRes?.data;
      const cropsArray = Array.isArray(cropsRaw)
        ? cropsRaw
        : (cropsRaw && typeof cropsRaw === "object" && "crops" in cropsRaw && Array.isArray((cropsRaw as { crops: Crop[] }).crops))
        ? (cropsRaw as { crops: Crop[] }).crops
        : [];
      setCrops(cropsArray);
      setBatches(batchesRes?.data?.batches || []);
    } catch (err: any) {
      setError(err?.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    (async () => {
      try {
        const [usersRes, statsRes, paymentsRes, cropsRes, batchesRes] = await Promise.all([
          apiRequest<{ success: boolean; data: { users: User[]; total: number } }>("/api/admin/users"),
          apiRequest<{ success: boolean; data: AdminStats }>("/api/admin/stats"),
          apiRequest<{ success: boolean; data: { payments: Payment[]; total: number; totalValidRevenue: number } }>(
            "/api/admin/payments?page=1&limit=50"
          ),
          apiRequest<{ success: boolean; data: { crops: Crop[] } | Crop[] }>("/api/crops"),
          apiRequest<{ success: boolean; data: { batches: Batch[]; total: number; page: number; totalPages: number } }>(
            `/api/admin/batches?page=${batchPage}&limit=20&status=${batchStatusFilter}&category=${batchCategoryFilter}&district=${batchDistrictFilter}`
          ),
        ]);
        setUsers(usersRes?.data?.users || []);
        setStats(statsRes?.data || null);
        setPayments(paymentsRes?.data?.payments || []);
        const cropsRaw = cropsRes?.data;
      const cropsArray = Array.isArray(cropsRaw)
        ? cropsRaw
        : (cropsRaw && typeof cropsRaw === "object" && "crops" in cropsRaw && Array.isArray((cropsRaw as { crops: Crop[] }).crops))
        ? (cropsRaw as { crops: Crop[] }).crops
        : [];
      setCrops(cropsArray);
        setBatches(batchesRes?.data?.batches || []);
      } catch (err: any) {
        setError(err?.message || "Failed to load admin data");
      } finally {
        setLoading(false);
      }
    })();
  }, [user, batchPage, batchStatusFilter, batchCategoryFilter, batchDistrictFilter]);

  if (isLoading) return <div className="p-8">Loading...</div>;
  if (!user || user.role !== "admin") return <div className="p-8">Redirecting to your dashboard...</div>;

  const verifyOperator = async (id: string, isVerified: boolean) => {
    try {
      await apiRequest(`/api/admin/users/${id}/verify`, {
        method: "PATCH",
        body: { isVerified },
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, isVerified } : u))
      );
    } catch (err: any) {
      setError(err?.message || "Failed to update verification");
    }
  };

  const resetCropForm = () => {
    setCropForm({ name: "", category: "Fruit", image: "", season: "", description: "", isActive: true });
    setEditingCrop(null);
    setCropError("");
  };

  const startEditCrop = (c: Crop) => {
    setEditingCrop(c);
    setCropForm({
      name: c.name,
      category: c.category,
      image: c.image,
      season: c.season || "",
      description: c.description || "",
      isActive: c.isActive,
    });
    setShowCropForm(true);
  };

  const handleCropSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCropError("");
    setCropSubmitting(true);
    try {
      if (editingCrop) {
        await apiRequest(`/api/crops/${editingCrop._id}`, {
          method: "PATCH",
          body: {
            name: cropForm.name,
            category: cropForm.category,
            image: cropForm.image,
            season: cropForm.season || undefined,
            description: cropForm.description || undefined,
            isActive: cropForm.isActive,
          },
        });
      } else {
        await apiRequest("/api/crops", {
          method: "POST",
          body: {
            name: cropForm.name,
            category: cropForm.category,
            image: cropForm.image,
            season: cropForm.season || undefined,
            description: cropForm.description || undefined,
            isActive: cropForm.isActive,
          },
        });
      }
      const res = await apiRequest<{ success: boolean; data: { crops: Crop[] } }>("/api/crops");
      setCrops(Array.isArray(res?.data?.crops) ? res.data.crops : []);
      setShowCropForm(false);
      resetCropForm();
    } catch (err: any) {
      setCropError(err?.message || "Failed to save crop");
    } finally {
      setCropSubmitting(false);
    }
  };

  const deleteCrop = async (id: string) => {
    if (!confirm("Delete this crop? This cannot be undone.")) return;
    try {
      await apiRequest(`/api/crops/${id}`, { method: "DELETE" });
      setCrops((prev) => prev.filter((c) => c._id !== id));
    } catch (err: any) {
      setError(err?.message || "Failed to delete crop");
    }
  };

  const toggleCropActive = async (c: Crop) => {
    try {
      await apiRequest(`/api/crops/${c._id}`, {
        method: "PATCH",
        body: { isActive: !c.isActive },
      });
      setCrops((prev) =>
        prev.map((x) => (x._id === c._id ? { ...x, isActive: !c.isActive } : x))
      );
    } catch (err: any) {
      setError(err?.message || "Failed to update crop");
    }
  };

  const paymentStatusCounts = payments.reduce<Record<string, number>>((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <>
      <h1 className="text-2xl font-bold text-primary mb-4">Admin Dashboard</h1>

      {loading ? (
        <div className="flex items-center gap-2 text-on-surface-variant">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading...
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>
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
              <div key={i} className="bg-white rounded-2xl p-4 border border-[#e8f3ec] shadow-sm">
                <p className="text-xs text-on-surface-variant mb-1">{s.label}</p>
                <p className="text-2xl font-bold text-primary">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Payment status chart */}
          <div className="bg-white rounded-2xl border border-[#e8f3ec] p-6 mb-6">
            <h2 className="text-lg font-bold text-primary mb-4">Payment Status Distribution</h2>
            {payments.length === 0 ? (
              <p className="text-on-surface-variant text-sm">No payment data.</p>
            ) : (
              <div className="flex items-end gap-4 h-40">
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

          {/* Crop Management */}
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold text-primary">Crop Management</h2>
            <Button
              onClick={() => {
                resetCropForm();
                setShowCropForm((v) => !v);
              }}
              className="bg-secondary text-white hover:bg-[#1b4332]"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-1" /> {showCropForm ? "Cancel" : "Add Crop"}
            </Button>
          </div>

          {showCropForm && (
            <form onSubmit={handleCropSubmit} className="bg-white rounded-2xl border border-[#e8f3ec] p-6 mb-6 space-y-4">
              <h3 className="text-lg font-bold text-primary">
                {editingCrop ? "Edit Crop" : "Create Crop"}
              </h3>
              {cropError && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{cropError}</div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-primary mb-1">Name</label>
                  <input
                    type="text"
                    value={cropForm.name}
                    onChange={(e) => setCropForm({ ...cropForm, name: e.target.value })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary mb-1">Category</label>
                  <select
                    value={cropForm.category}
                    onChange={(e) => setCropForm({ ...cropForm, category: e.target.value })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  >
                    {CROP_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary mb-1">Image URL</label>
                  <input
                    type="url"
                    value={cropForm.image}
                    onChange={(e) => setCropForm({ ...cropForm, image: e.target.value })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary mb-1">Season</label>
                  <input
                    type="text"
                    value={cropForm.season}
                    onChange={(e) => setCropForm({ ...cropForm, season: e.target.value })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-primary mb-1">Description</label>
                <textarea
                  value={cropForm.description}
                  onChange={(e) => setCropForm({ ...cropForm, description: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  rows={2}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={cropForm.isActive}
                  onChange={(e) => setCropForm({ ...cropForm, isActive: e.target.checked })}
                  id="isActive"
                />
                <label htmlFor="isActive" className="text-sm text-primary">
                  Active
                </label>
              </div>
              <Button type="submit" disabled={cropSubmitting} className="bg-secondary text-white hover:bg-[#1b4332]">
                {cropSubmitting ? "Saving..." : editingCrop ? "Update Crop" : "Create Crop"}
              </Button>
            </form>
          )}

          <div className="bg-white rounded-2xl border border-[#e8f3ec] overflow-hidden mb-6">
            <table className="w-full text-sm">
              <thead className="bg-surface-container-low">
                <tr>
                  <th className="text-left p-3 text-primary">Name</th>
                  <th className="text-left p-3 text-primary">Category</th>
                  <th className="text-left p-3 text-primary">Season</th>
                  <th className="text-left p-3 text-primary">Status</th>
                  <th className="text-left p-3 text-primary">Actions</th>
                </tr>
              </thead>
              <tbody>
                {crops.map((c) => (
                  <tr key={c._id} className="border-t border-[#e8f3ec]">
                    <td className="p-3 font-medium text-primary">{c.name}</td>
                    <td className="p-3">{c.category}</td>
                    <td className="p-3 text-xs">{c.season || "—"}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${c.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                        {c.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="p-3 flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => startEditCrop(c)}>
                        <Edit2 className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => toggleCropActive(c)}>
                        {c.isActive ? "Deactivate" : "Activate"}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => deleteCrop(c._id)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {crops.length === 0 && (
              <div className="p-6 text-center text-on-surface-variant">No crops yet.</div>
            )}
          </div>

          {/* User Management */}
          <h2 className="text-xl font-bold text-primary mb-3">User Management</h2>
          <div className="bg-white rounded-2xl border border-[#e8f3ec] overflow-hidden mb-6">
            <table className="w-full text-sm">
              <thead className="bg-surface-container-low">
                <tr>
                  <th className="text-left p-3 text-primary">Name</th>
                  <th className="text-left p-3 text-primary">Email</th>
                  <th className="text-left p-3 text-primary">Role</th>
                  <th className="text-left p-3 text-primary">Verified</th>
                  <th className="text-left p-3 text-primary">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-[#e8f3ec]">
                    <td className="p-3 font-medium text-primary">{u.name}</td>
                    <td className="p-3 text-xs">{u.email}</td>
                    <td className="p-3">
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-surface-container-low text-primary">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3">
                      {u.role === "operator" ? (
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${u.isVerified ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                          {u.isVerified ? "Verified" : "Pending"}
                        </span>
                      ) : (
                        <span className="text-xs text-on-surface-variant">N/A</span>
                      )}
                    </td>
                    <td className="p-3">
                      {u.role === "operator" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => verifyOperator(u.id, !u.isVerified)}
                        >
                          {u.isVerified ? "Unverify" : "Verify"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Batch Management */}
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold text-primary">All Batches</h2>
          </div>
          <div className="bg-white rounded-2xl border border-[#e8f3ec] overflow-hidden mb-6">
            <div className="bg-surface-container-low p-3 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-sm overflow-x-auto">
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
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="font-medium text-primary">Category</span>
                <select
                  value={batchCategoryFilter}
                  onChange={(e) => { setBatchCategoryFilter(e.target.value); setBatchPage(1); }}
                  className="rounded-lg border border-zinc-300 px-2 py-1 text-xs"
                >
                  <option value="">All</option>
                  {CROP_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="font-medium text-primary">District</span>
                <input
                  type="text"
                  value={batchDistrictFilter}
                  onChange={(e) => { setBatchDistrictFilter(e.target.value); setBatchPage(1); }}
                  className="rounded-lg border border-zinc-300 px-2 py-1 text-xs"
                  placeholder="Filter by district"
                />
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

          {/* Transactions */}
          <h2 className="text-xl font-bold text-primary mb-3">Transactions</h2>
          <div className="bg-white rounded-2xl border border-[#e8f3ec] overflow-hidden">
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
          </div>
        </>
      )}
    </>
  );
}
