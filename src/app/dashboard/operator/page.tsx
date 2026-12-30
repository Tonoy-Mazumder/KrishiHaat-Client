"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Loader2, Package, CheckCircle, AlertCircle, Plus, Edit2, Trash2, List, ChevronDown, ChevronUp } from "lucide-react";

interface Batch {
  _id: string;
  cropName: string;
  category: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: string;
  operatorEmail: string;
  farmName: string;
}

interface Crop {
  _id: string;
  name: string;
  category: string;
  isActive: boolean;
}

interface OperatorStats {
  totalBatches: number;
  openBatches: number;
  totalKg: number;
  availableKg: number;
  soldKg: number;
  totalRevenue: number;
}

interface Order {
  _id: string;
  batchId: string;
  buyerName?: string;
  buyerEmail?: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  tranId: string;
  createdAt: string;
}

export default function OperatorDashboard() {
  const { user, isLoading, signOut } = useAuth();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Batch | null>(null);

  const [stats, setStats] = useState<OperatorStats | null>(null);

  const [ordersByBatch, setOrdersByBatch] = useState<Record<string, Order[]>>({});
  const [ordersLoading, setOrdersLoading] = useState<Record<string, boolean>>({});
  const [openOrdersFor, setOpenOrdersFor] = useState<string | null>(null);

  const [form, setForm] = useState({
    cropId: "",
    title: "",
    description: "",
    image: "",
    district: "",
    harvestDate: "",
    totalKg: 0,
    pricePerKg: 0,
    minOrderKg: 1,
    deliveryCharge: 0,
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const loadBatchesAndStats = async () => {
    try {
      const [batchesRes, statsRes] = await Promise.all([
        apiRequest<{ success: boolean; data: { batches: Batch[] } }>("/api/batches?page=1&limit=100"),
        apiRequest<{ success: boolean; data: OperatorStats }>("/api/operator/stats"),
      ]);
      const allBatches = Array.isArray(batchesRes?.data?.batches)
        ? batchesRes.data.batches
        : [];
      setBatches(allBatches.filter((b) => b.operatorEmail === user?.email));
      setStats(statsRes?.data || null);
    } catch (err: any) {
      setError(err?.message || "Failed to load data");
    }
  };

  useEffect(() => {
    if (!user || user.role !== "operator") return;
    (async () => {
      try {
        const [batchesRes, cropsRes, statsRes] = await Promise.all([
          apiRequest<{ success: boolean; data: { batches: Batch[] } }>("/api/batches?page=1&limit=100"),
          apiRequest<{ success: boolean; data: { crops: Crop[] } }>("/api/crops"),
          apiRequest<{ success: boolean; data: OperatorStats }>("/api/operator/stats"),
        ]);
        const allBatches = Array.isArray(batchesRes?.data?.batches)
          ? batchesRes.data.batches
          : [];
        setBatches(allBatches.filter((b) => b.operatorEmail === user.email));
        const allCrops = Array.isArray(cropsRes?.data?.crops)
          ? cropsRes.data.crops
          : [];
        setCrops(allCrops.filter((c) => c.isActive));
        setStats(statsRes?.data || null);
      } catch (err: any) {
        setError(err?.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  if (isLoading) return <main className="p-8">Loading...</main>;
  if (!user || user.role !== "operator") return <main className="p-8">Checking session...</main>;

  const resetForm = () => {
    setForm({
      cropId: "",
      title: "",
      description: "",
      image: "",
      district: "",
      harvestDate: "",
      totalKg: 0,
      pricePerKg: 0,
      minOrderKg: 1,
      deliveryCharge: 0,
    });
    setEditing(null);
    setFormError("");
  };

  const startEdit = (b: Batch) => {
    setEditing(b);
    setForm({
      cropId: "",
      title: b.title,
      description: b.description,
      image: b.image,
      district: b.district,
      harvestDate: b.harvestDate.split("T")[0],
      totalKg: b.totalKg,
      pricePerKg: b.pricePerKg,
      minOrderKg: b.minOrderKg,
      deliveryCharge: b.deliveryCharge,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      if (editing) {
        await apiRequest(`/api/batches/${editing._id}`, {
          method: "PATCH",
          body: {
            title: form.title,
            description: form.description,
            image: form.image,
            district: form.district,
            harvestDate: form.harvestDate,
            pricePerKg: form.pricePerKg,
            minOrderKg: form.minOrderKg,
            deliveryCharge: form.deliveryCharge,
          },
        });
      } else {
        await apiRequest("/api/batches", {
          method: "POST",
          body: {
            cropId: form.cropId,
            title: form.title,
            description: form.description,
            image: form.image,
            district: form.district,
            harvestDate: form.harvestDate,
            totalKg: form.totalKg,
            pricePerKg: form.pricePerKg,
            minOrderKg: form.minOrderKg,
            deliveryCharge: form.deliveryCharge,
          },
        });
      }
      await loadBatchesAndStats();
      setShowForm(false);
      resetForm();
    } catch (err: any) {
      setFormError(err?.message || "Failed to save batch");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (b: Batch) => {
    if (!confirm(`Delete batch "${b.title}"? This cannot be undone.`)) return;
    try {
      await apiRequest(`/api/batches/${b._id}`, { method: "DELETE" });
      await loadBatchesAndStats();
    } catch (err: any) {
      setError(err?.message || "Failed to delete batch");
    }
  };

  const handleStatusChange = async (b: Batch, newStatus: string) => {
    if (newStatus === "cancelled") {
      const ok = confirm(
        `Cancel batch "${b.title}"? Associated confirmed orders will be cancelled and their payment status set to refund_pending.`
      );
      if (!ok) return;
    }
    try {
      await apiRequest(`/api/batches/${b._id}/status`, {
        method: "PATCH",
        body: { status: newStatus },
      });
      await loadBatchesAndStats();
    } catch (err: any) {
      setError(err?.message || "Failed to update status");
    }
  };

  const toggleOrders = async (b: Batch) => {
    if (openOrdersFor === b._id) {
      setOpenOrdersFor(null);
      return;
    }
    setOpenOrdersFor(b._id);
    if (!ordersByBatch[b._id]) {
      setOrdersLoading((prev) => ({ ...prev, [b._id]: true }));
      try {
        const res = await apiRequest<{ success: boolean; data: { orders: Order[] } }>(
          `/api/batches/${b._id}/orders`
        );
        setOrdersByBatch((prev) => ({ ...prev, [b._id]: res?.data?.orders || [] }));
      } catch (err: any) {
        setError(err?.message || "Failed to load orders");
      } finally {
        setOrdersLoading((prev) => ({ ...prev, [b._id]: false }));
      }
    }
  };

  const validTransitions: Record<string, string[]> = {
    open: ["dispatched", "cancelled"],
    dispatched: ["delivered"],
    delivered: [],
    cancelled: [],
  };

  return (
    <DashboardShell user={user} onSignOut={signOut}>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-[#1b4332]">Operator Dashboard</h1>
        {user.isVerified && (
          <Button
            onClick={() => {
              resetForm();
              setShowForm((v) => !v);
            }}
            className="bg-[#2d6a4f] text-white hover:bg-[#1b4332]"
          >
            <Plus className="w-4 h-4 mr-2" /> {showForm ? "Cancel" : "Create Batch"}
          </Button>
        )}
      </div>

      {!user.isVerified && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2 font-semibold mb-1">
            <AlertCircle className="w-5 h-5" /> Verification required
          </div>
          <p className="text-sm">
            Your account is waiting for admin verification. You can create batches
            after an admin verifies you.
          </p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-[#40916c]">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading...
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            {[
              { label: "Total Batches", value: stats?.totalBatches ?? 0 },
              { label: "Open Batches", value: stats?.openBatches ?? 0 },
              { label: "Total Kg Offered", value: stats?.totalKg ?? 0 },
              { label: "Kg Sold", value: stats?.soldKg ?? 0 },
              { label: "Available Kg", value: stats?.availableKg ?? 0 },
              { label: "Valid Revenue (BDT)", value: (stats?.totalRevenue ?? 0).toFixed(2) },
            ].map((s, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-[#e8f3ec] shadow-sm">
                <p className="text-xs text-[#40916c] mb-1">{s.label}</p>
                <p className="text-2xl font-bold text-[#1b4332]">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Create/Edit Form */}
          {showForm && user.isVerified && (
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-[#e8f3ec] p-6 mb-6 space-y-4">
              <h2 className="text-lg font-bold text-[#1b4332]">
                {editing ? "Edit Batch" : "Create New Batch"}
              </h2>
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{formError}</div>
              )}
              {!editing && (
                <div>
                  <label className="block text-sm font-medium text-[#1b4332] mb-1">Crop</label>
                  <select
                    value={form.cropId}
                    onChange={(e) => setForm({ ...form, cropId: e.target.value })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                    required
                  >
                    <option value="">Select crop</option>
                    {crops.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1b4332] mb-1">Title</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1b4332] mb-1">District</label>
                  <input
                    type="text"
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1b4332] mb-1">Harvest Date</label>
                  <input
                    type="date"
                    value={form.harvestDate}
                    onChange={(e) => setForm({ ...form, harvestDate: e.target.value })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
                {!editing && (
                  <div>
                    <label className="block text-sm font-medium text-[#1b4332] mb-1">Total Kg</label>
                    <input
                      type="number"
                      value={form.totalKg}
                      onChange={(e) => setForm({ ...form, totalKg: Number(e.target.value) })}
                      className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                      required
                      min={1}
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-[#1b4332] mb-1">Price / kg</label>
                  <input
                    type="number"
                    value={form.pricePerKg}
                    onChange={(e) => setForm({ ...form, pricePerKg: Number(e.target.value) })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                    required
                    min={0.01}
                    step={0.01}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1b4332] mb-1">Min Order Kg</label>
                  <input
                    type="number"
                    value={form.minOrderKg}
                    onChange={(e) => setForm({ ...form, minOrderKg: Number(e.target.value) })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                    required
                    min={1}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1b4332] mb-1">Delivery Charge</label>
                  <input
                    type="number"
                    value={form.deliveryCharge}
                    onChange={(e) => setForm({ ...form, deliveryCharge: Number(e.target.value) })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                    required
                    min={0}
                    step={0.01}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1b4332] mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1b4332] mb-1">Image URL</label>
                <input
                  type="url"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <Button type="submit" disabled={submitting} className="bg-[#2d6a4f] text-white hover:bg-[#1b4332]">
                {submitting ? "Saving..." : editing ? "Update Batch" : "Create Batch"}
              </Button>
            </form>
          )}

          {/* Batches list */}
          <h2 className="text-xl font-bold text-[#1b4332] mb-3">My Harvest Batches</h2>
          {batches.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center text-[#40916c] border border-[#e8f3ec]">
              No batches yet.
            </div>
          ) : (
            <div className="space-y-4">
              {batches.map((b) => (
                <div key={b._id} className="bg-white rounded-2xl border border-[#e8f3ec] p-5 shadow-sm">
                  <div className="flex items-start justify-between mb-2 flex-wrap gap-2">
                    <div>
                      <h3 className="font-semibold text-[#1b4332]">{b.title}</h3>
                      <p className="text-xs text-[#40916c]">{b.cropName} · {b.district}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${b.status === "open" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                      {b.status}
                    </span>
                  </div>
                  <div className="text-sm text-[#40916c] space-y-1 mb-3">
                    <p>Price: ৳{b.pricePerKg}/kg · Min: {b.minOrderKg} kg</p>
                    <p>Sold: {b.totalKg - b.availableKg} / {b.totalKg} kg</p>
                    <p>Harvest: {b.harvestDate.split("T")[0]}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {b.status === "open" && user.isVerified && (
                      <Button size="sm" variant="outline" onClick={() => startEdit(b)}>
                        <Edit2 className="w-3 h-3 mr-1" /> Edit
                      </Button>
                    )}
                    {validTransitions[b.status]?.map((next) => (
                      <Button
                        key={next}
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(b, next)}
                      >
                        {next === "dispatched" && "Dispatch"}
                        {next === "cancelled" && "Cancel"}
                        {next === "delivered" && "Mark Delivered"}
                      </Button>
                    ))}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleOrders(b)}
                    >
                      <List className="w-3 h-3 mr-1" /> Orders
                      {openOrdersFor === b._id ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}
                    </Button>
                    {b.status === "open" && user.isVerified && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(b)}
                      >
                        <Trash2 className="w-3 h-3 mr-1" /> Delete
                      </Button>
                    )}
                  </div>

                  {openOrdersFor === b._id && (
                    <div className="mt-4 border-t border-[#e8f3ec] pt-4">
                      <h3 className="text-sm font-bold text-[#1b4332] mb-2">Orders Received</h3>
                      {ordersLoading[b._id] ? (
                        <div className="flex items-center gap-2 text-[#40916c] text-sm">
                          <Loader2 className="w-4 h-4 animate-spin" /> Loading orders...
                        </div>
                      ) : (ordersByBatch[b._id] || []).length === 0 ? (
                        <div className="text-sm text-[#40916c]">No orders for this batch.</div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead className="bg-[#e8f3ec]">
                              <tr>
                                <th className="text-left p-2 text-[#1b4332]">Tran ID</th>
                                <th className="text-left p-2 text-[#1b4332]">Buyer</th>
                                <th className="text-left p-2 text-[#1b4332]">Qty</th>
                                <th className="text-left p-2 text-[#1b4332]">Amount</th>
                                <th className="text-left p-2 text-[#1b4332]">Order Status</th>
                                <th className="text-left p-2 text-[#1b4332]">Payment</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(ordersByBatch[b._id] || []).map((o) => (
                                <tr key={o._id} className="border-t border-[#e8f3ec]">
                                  <td className="p-2 font-mono">{o.tranId}</td>
                                  <td className="p-2">{o.buyerName || o.buyerEmail}</td>
                                  <td className="p-2">{o.quantityKg} kg</td>
                                  <td className="p-2 font-semibold text-[#2d6a4f]">৳{o.totalAmount}</td>
                                  <td className="p-2">{o.status}</td>
                                  <td className="p-2">{o.paymentStatus}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}
