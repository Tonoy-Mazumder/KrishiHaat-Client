"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/form-controls";
import { Card, CardHeader, CardTitle, CardContent, StatCard } from "@/components/ui/card";
import { Loader2, Plus, Edit2, Trash2, List, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";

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
    if (!window.confirm(`Delete batch "${b.title}"? This cannot be undone.`)) return;
    try {
      await apiRequest(`/api/batches/${b._id}`, { method: "DELETE" });
      await loadBatchesAndStats();
      toast.success("Harvest batch deleted successfully.");
    } catch (err: any) {
      setError(err?.message || "Failed to delete batch");
      toast.error("Failed to delete harvest batch. Please try again.");
    }
  };

  const handleStatusChange = async (b: Batch, newStatus: string) => {
    if (newStatus === "cancelled") {
      const ok = window.confirm(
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
      toast.success("Harvest batch cancelled successfully.");
    } catch (err: any) {
      setError(err?.message || "Failed to update status");
      toast.error("Failed to update batch status. Please try again.");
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-heading font-semibold text-primary">Operator Dashboard</h1>
          {!user.isVerified && (
            <p className="text-sm text-on-surface-variant">Account pending admin verification.</p>
          )}
        </div>
        {user.isVerified && (
          <Button
            onClick={() => {
              resetForm();
              setShowForm((v) => !v);
            }}
          >
            <Plus className="w-4 h-4 mr-2" /> {showForm ? "Cancel" : "Create Batch"}
          </Button>
        )}
      </div>

      {!user.isVerified && (
        <div className="mb-6 rounded-lg border border-warning-container/40 bg-warning-container p-4">
          <div className="flex items-center gap-2 text-sm font-medium mb-1">
            <span className="text-warning">Verification required</span>
          </div>
          <p className="text-xs">Your account is waiting for admin verification. You can create batches after an admin verifies you.</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2"><Loader2 className="animate-spin" /> Loading...</div>
      ) : error ? (
        <div className="mb-6 rounded-md p-4 bg-error-container text-on-error-container">{error}</div>
      ) : (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-2">
            <StatCard label="Total Batches" value={stats?.totalBatches ?? 0} />
            <StatCard label="Open Batches" value={stats?.openBatches ?? 0} />
            <StatCard label="Total Kg Offered" value={stats?.totalKg ?? 0} />
            <StatCard label="Sold Kg" value={stats?.soldKg ?? 0} />
            <StatCard label="Available Kg" value={stats?.availableKg ?? 0} />
            <StatCard label="Valid Revenue (BDT)" value={(stats?.totalRevenue ?? 0).toFixed(2)} />
          </div>

          {/* Create/Edit Form */}
          {showForm && user.isVerified && (
            <Card>
              <CardHeader>
                <CardTitle>{editing ? "Edit Batch" : "Create New Batch"}</CardTitle>
                {formError && <div className="text-sm text-error">{formError}</div>}
              </CardHeader>
              <CardContent className="space-y-4">
                {!editing && (
                  <div>
                    <label className="text-xs text-on-surface-variant block mb-1">Crop</label>
                    <TextInput value={form.cropId} />
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-on-surface-variant block mb-1">Title</label>
                    <TextInput value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs text-on-surface-variant block mb-1">District</label>
                    <TextInput value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs text-on-surface-variant block mb-1">Harvest Date</label>
                    <TextInput type="date" value={form.harvestDate} onChange={(e) => setForm({ ...form, harvestDate: e.target.value })} />
                  </div>
                  {!editing && (
                    <div>
                      <label className="text-xs text-on-surface-variant block mb-1">Total Kg</label>
                      <TextInput type="number" value={form.totalKg} onChange={(e) => setForm({ ...form, totalKg: Number(e.target.value) })} min={1} />
                    </div>
                  )}
                  <div>
                    <label className="text-xs text-on-surface-variant block mb-1">Price / kg</label>
                    <TextInput type="number" value={form.pricePerKg} onChange={(e) => setForm({ ...form, pricePerKg: Number(e.target.value) })} min={0.01} step={0.01} />
                  </div>
                  <div>
                    <label className="text-xs text-on-surface-variant block mb-1">Min Order Kg</label>
                    <TextInput type="number" value={form.minOrderKg} onChange={(e) => setForm({ ...form, minOrderKg: Number(e.target.value) })} min={1} />
                  </div>
                  <div>
                    <label className="text-xs text-on-surface-variant block mb-1">Delivery Charge</label>
                    <TextInput type="number" value={form.deliveryCharge} onChange={(e) => setForm({ ...form, deliveryCharge: Number(e.target.value) })} min={0} step={0.01} />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-on-surface-variant block mb-1">Description</label>
                  <textarea className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
                </div>
                <div>
                  <label className="text-xs text-on-surface-variant block mb-1">Image URL</label>
                  <TextInput type="url" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" disabled={submitting} onClick={(e) => { e.preventDefault(); void handleSubmit(e as React.FormEvent); }}>
                    {submitting ? "Saving..." : editing ? "Update Batch" : "Create Batch"}
                  </Button>
                  <Button variant="outline" size="sm" onClick={resetForm}>Cancel</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Batches list */}
          <div>
            <h2 className="font-heading text-xl font-semibold text-primary mb-4">My Harvest Batches</h2>
            {batches.length === 0 ? (
              <Card className="p-8 text-center"><p className="text-on-surface-variant">No batches yet.</p></Card>
            ) : (
              <div className="space-y-3">
                {batches.map((b) => (
                  <Card key={b._id}>
                    <div className="flex items-start justify-between mb-2 flex-wrap gap-2">
                      <div>
                        <h3 className="font-heading font-semibold">{b.title}</h3>
                        <p className="text-xs text-on-surface-variant">{b.cropName} · {b.district}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${b.status === "open" ? "bg-success-container text-on-success-container" : "bg-surface-container-low text-on-surface-variant"}`}>
                        {b.status}
                      </span>
                    </div>
                    <div className="text-sm text-on-surface-variant space-y-1 mb-3">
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
                        <Button key={next} size="sm" variant="outline" onClick={() => handleStatusChange(b, next)}>
                          {next === "dispatched" && "Dispatch"}
                          {next === "cancelled" && "Cancel"}
                          {next === "delivered" && "Mark Delivered"}
                        </Button>
                      ))}
                      <Button size="sm" variant="outline" onClick={() => toggleOrders(b)}>
                        <List className="w-3 h-3 mr-1" /> Orders
                        {openOrdersFor === b._id ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}
                      </Button>
                      {b.status === "open" && user.isVerified && (
                        <Button size="sm" variant="outline" onClick={() => handleDelete(b)}>
                          <Trash2 className="w-3 h-3 mr-1" /> Delete
                        </Button>
                      )}
                    </div>

                    {openOrdersFor === b._id && (
                      <div className="mt-4 border-t border-outline-variant/60 pt-4">
                        <h3 className="font-heading text-sm font-semibold text-primary mb-2">Orders Received</h3>
                        {ordersLoading[b._id] ? (
                          <div className="flex items-center gap-2 text-xs text-on-surface-variant"><Loader2 className="animate-spin w-4 h-4" /> Loading orders...</div>
                        ) : (ordersByBatch[b._id] || []).length === 0 ? (
                          <p className="text-xs text-on-surface-variant">No orders for this batch.</p>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs mt-1">
                              <thead className="bg-surface-container-low">
                                <tr>
                                  <th className="p-2 text-left text-on-surface-variant">Tran ID</th>
                                  <th className="p-2 text-left text-on-surface-variant">Buyer</th>
                                  <th className="p-2 text-left text-on-surface-variant">Qty</th>
                                  <th className="p-2 text-left text-on-surface-variant">Amount</th>
                                  <th className="p-2 text-left text-on-surface-variant">Order Status</th>
                                  <th className="p-2 text-left text-on-surface-variant">Payment</th>
                                </tr>
                              </thead>
                              <tbody>
                                {(ordersByBatch[b._id] || []).map((o) => (
                                  <tr key={o._id} className="border-t border-outline-variant/60">
                                    <td className="p-2 font-mono">{o.tranId}</td>
                                    <td className="p-2">{o.buyerName || o.buyerEmail}</td>
                                    <td className="p-2">{o.quantityKg} kg</td>
                                    <td className="p-2 font-semibold">৳{o.totalAmount}</td>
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
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
