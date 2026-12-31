
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/form-controls";
import {
  Card,
  StatCard,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import {
  Loader2,
  Plus,
  Edit2,
  Trash2,
  List,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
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

const initialForm = {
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
};

export default function OperatorDashboard() {
  const { user, isLoading } = useAuth();

  const [batches, setBatches] = useState<Batch[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Create and Edit Dialog states.
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingDialogOpen, setEditingDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Batch | null>(null);

  // Cancel Dialog states.
  const [cancelBatch, setCancelBatch] = useState<Batch | null>(null);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  // Delete Dialog states.
  const [deleteBatch, setDeleteBatch] = useState<Batch | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [stats, setStats] = useState<OperatorStats | null>(null);

  const [ordersByBatch, setOrdersByBatch] = useState<
    Record<string, Order[]>
  >({});

  const [ordersLoading, setOrdersLoading] = useState<
    Record<string, boolean>
  >({});

  const [openOrdersFor, setOpenOrdersFor] = useState<string | null>(null);

  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Districts
  const [districts, setDistricts] = useState<string[]>([]);
  const [districtsLoading, setDistrictsLoading] = useState(true);
  const [districtsError, setDistrictsError] = useState("");

  // Load districts from backend.
  useEffect(() => {
    let cancelled = false;
    async function loadDistricts() {
      try {
        const res = await apiRequest<{ data: string[] }>("/api/v1/reference-data/districts", {
          credentials: "include",
        });
        if (!cancelled) {
          setDistricts(res.data || []);
        }
      } catch (err: any) {
        if (!cancelled) {
          setDistrictsError(err?.message || "Failed to load districts");
        }
      } finally {
        if (!cancelled) {
          setDistrictsLoading(false);
        }
      }
    }
    void loadDistricts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load batches and statistics.
  const loadBatchesAndStats = async () => {
    try {
      const [batchesRes, statsRes] = await Promise.all([
        apiRequest<{
          success: boolean;
          data: { batches: Batch[] };
        }>("/api/batches?page=1&limit=100"),

        apiRequest<{
          success: boolean;
          data: OperatorStats;
        }>("/api/operator/stats"),
      ]);

      const allBatches = Array.isArray(batchesRes?.data?.batches)
        ? batchesRes.data.batches
        : [];

      setBatches(
        allBatches.filter(
          (batch) => batch.operatorEmail === user?.email
        )
      );

      setStats(statsRes?.data || null);
    } catch (err: any) {
      setError(err?.message || "Failed to load data");
    }
  };

  // Load initial dashboard data.
  useEffect(() => {
    if (!user || user.role !== "operator") return;

    let isActive = true;

    const loadDashboard = async () => {
      try {
        const [batchesRes, cropsRes, statsRes] = await Promise.all([
          apiRequest<{
            success: boolean;
            data: { batches: Batch[] };
          }>("/api/batches?page=1&limit=100"),

          apiRequest<{
            success: boolean;
            data: { crops: Crop[] };
          }>("/api/crops"),

          apiRequest<{
            success: boolean;
            data: OperatorStats;
          }>("/api/operator/stats"),
        ]);

        if (!isActive) return;

        const allBatches = Array.isArray(batchesRes?.data?.batches)
          ? batchesRes.data.batches
          : [];

        setBatches(
          allBatches.filter(
            (batch) => batch.operatorEmail === user.email
          )
        );

        const allCrops = Array.isArray(cropsRes?.data?.crops)
          ? cropsRes.data.crops
          : [];

        setCrops(allCrops.filter((crop) => crop.isActive));
        setStats(statsRes?.data || null);
      } catch (err: any) {
        if (isActive) {
          setError(err?.message || "Failed to load data");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    void loadDashboard();

    return () => {
      isActive = false;
    };
  }, [user]);

  // Reset form.
  const resetForm = () => {
    setForm(initialForm);
    setEditing(null);
    setFormError("");
  };

  // Open Create Dialog.
  const startCreate = () => {
    resetForm();
    setCreateDialogOpen(true);
  };

  // Open Edit Dialog.
  const startEdit = (batch: Batch) => {
    setCreateDialogOpen(false);

    setEditing(batch);

    setForm({
      cropId: "",
      title: batch.title,
      description: batch.description,
      image: batch.image,
      district: batch.district,
      harvestDate: batch.harvestDate.split("T")[0],
      totalKg: batch.totalKg,
      pricePerKg: batch.pricePerKg,
      minOrderKg: batch.minOrderKg,
      deliveryCharge: batch.deliveryCharge,
    });

    setFormError("");
    setEditingDialogOpen(true);
  };

  // Create or update batch.
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (submitting) return;

    setFormError("");
    setSubmitting(true);

    const isEditing = Boolean(editing);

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

      if (isEditing) {
        setEditingDialogOpen(false);
        toast.success("Harvest batch updated successfully.");
      } else {
        setCreateDialogOpen(false);
        toast.success("Harvest batch created successfully.");
      }

      resetForm();
    } catch (err: any) {
      setFormError(err?.message || "Failed to save batch");
    } finally {
      setSubmitting(false);
    }
  };

  // Open Delete Confirmation Dialog.
  const handleDelete = (batch: Batch) => {
    setDeleteBatch(batch);
    setDeleteDialogOpen(true);
  };

  // Confirm batch deletion.
  const confirmDelete = async () => {
    if (!deleteBatch || isDeleting) return;

    setIsDeleting(true);

    try {
      await apiRequest(`/api/batches/${deleteBatch._id}`, {
        method: "DELETE",
      });

      setDeleteDialogOpen(false);
      setDeleteBatch(null);

      await loadBatchesAndStats();

      toast.success("Harvest batch deleted successfully.");
    } catch (err: any) {
      setError(err?.message || "Failed to delete batch");
      toast.error("Failed to delete harvest batch. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Open cancellation dialog or update another status.
  const handleStatusChange = async (
    batch: Batch,
    newStatus: string
  ) => {
    if (newStatus === "cancelled") {
      setCancelBatch(batch);
      setCancelDialogOpen(true);
      return;
    }

    try {
      await apiRequest(`/api/batches/${batch._id}/status`, {
        method: "PATCH",
        body: { status: newStatus },
      });

      await loadBatchesAndStats();

      toast.success(`Batch ${newStatus} successfully.`);
    } catch (err: any) {
      setError(err?.message || "Failed to update status");
      toast.error("Failed to update batch status. Please try again.");
    }
  };

  // Confirm batch cancellation.
  const confirmCancellation = async () => {
    if (!cancelBatch || isCancelling) return;

    setIsCancelling(true);

    try {
      await apiRequest(`/api/batches/${cancelBatch._id}/status`, {
        method: "PATCH",
        body: { status: "cancelled" },
      });

      setCancelDialogOpen(false);
      setCancelBatch(null);

      await loadBatchesAndStats();

      toast.success("Harvest batch cancelled successfully.");
    } catch (err: any) {
      setError(err?.message || "Failed to cancel batch");
      toast.error("Failed to cancel harvest batch. Please try again.");
    } finally {
      setIsCancelling(false);
    }
  };

  // Show or hide orders.
  const toggleOrders = async (batch: Batch) => {
    if (openOrdersFor === batch._id) {
      setOpenOrdersFor(null);
      return;
    }

    setOpenOrdersFor(batch._id);

    if (!ordersByBatch[batch._id]) {
      setOrdersLoading((prev) => ({
        ...prev,
        [batch._id]: true,
      }));

      try {
        const res = await apiRequest<{
          success: boolean;
          data: { orders: Order[] };
        }>(`/api/batches/${batch._id}/orders`);

        setOrdersByBatch((prev) => ({
          ...prev,
          [batch._id]: res?.data?.orders || [],
        }));
      } catch (err: any) {
        setError(err?.message || "Failed to load orders");
      } finally {
        setOrdersLoading((prev) => ({
          ...prev,
          [batch._id]: false,
        }));
      }
    }
  };

  const validTransitions: Record<string, string[]> = {
    open: ["dispatched", "cancelled"],
    dispatched: ["delivered"],
    delivered: [],
    cancelled: [],
  };

  if (isLoading) {
    return <div className="p-8">Loading...</div>;
  }

  if (!user || user.role !== "operator") {
    return <div className="p-8">Redirecting to your dashboard...</div>;
  }

  return (
    <>
      {/* Dashboard Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-heading font-semibold text-primary">
            Operator Dashboard
          </h1>

          {!user.isVerified && (
            <p className="text-sm text-on-surface-variant">
              Account pending admin verification.
            </p>
          )}
        </div>

        {user.isVerified && (
          <Button onClick={startCreate}>
            <Plus className="w-4 h-4 mr-2" />
            Create Batch
          </Button>
        )}
      </div>

      {!user.isVerified && (
        <div className="mb-6 rounded-lg border border-warning-container/40 bg-warning-container p-4">
          <div className="flex items-center gap-2 text-sm font-medium mb-1">
            <span className="text-warning">
              Verification required
            </span>
          </div>

          <p className="text-xs">
            Your account is waiting for admin verification. You can create
            batches after an admin verifies you.
          </p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2">
          <Loader2 className="animate-spin" />
          Loading...
        </div>
      ) : error ? (
        <div className="mb-6 rounded-md p-4 bg-error-container text-on-error-container">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-2">
            <StatCard
              label="Total Batches"
              value={stats?.totalBatches ?? 0}
            />

            <StatCard
              label="Open Batches"
              value={stats?.openBatches ?? 0}
            />

            <StatCard
              label="Total Kg Offered"
              value={stats?.totalKg ?? 0}
            />

            <StatCard
              label="Sold Kg"
              value={stats?.soldKg ?? 0}
            />

            <StatCard
              label="Available Kg"
              value={stats?.availableKg ?? 0}
            />

            <StatCard
              label="Valid Revenue (BDT)"
              value={(stats?.totalRevenue ?? 0).toFixed(2)}
            />
          </div>

          {/* Create Batch Dialog */}
          <Dialog
            open={createDialogOpen}
            onOpenChange={(open) => {
              if (!submitting) {
                setCreateDialogOpen(open);

                if (!open) {
                  resetForm();
                }
              }
            }}
          >
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Create New Batch</DialogTitle>

                <DialogDescription>
                  Add a new harvest batch for buyers.
                </DialogDescription>
              </DialogHeader>

              {formError && (
                <p className="text-sm text-error">{formError}</p>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs block mb-1">Crop</label>

                  <select
                    className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
                    value={form.cropId}
                    onChange={(e) =>
                      setForm({ ...form, cropId: e.target.value })
                    }
                    required
                  >
                    <option value="">Select a crop</option>

                    {crops.map((crop) => (
                      <option key={crop._id} value={crop._id}>
                        {crop.name} - {crop.category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs block mb-1">Title</label>

                    <TextInput
                      value={form.title}
                      onChange={(e) =>
                        setForm({ ...form, title: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs block mb-1">District</label>

                    <select
                      value={form.district}
                      onChange={(e) =>
                        setForm({ ...form, district: e.target.value })
                      }
                      className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
                      required
                    >
                      <option value="">Select a district</option>
                      {districts.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                      {districtsLoading && (
                        <option value="" disabled>
                          Loading districts...
                        </option>
                      )}
                      {districtsError && (
                        <option value="" disabled>
                          Failed to load districts
                        </option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs block mb-1">
                      Harvest Date
                    </label>

                    <TextInput
                      type="date"
                      value={form.harvestDate}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          harvestDate: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs block mb-1">Total Kg</label>

                    <TextInput
                      type="number"
                      value={form.totalKg}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          totalKg: Number(e.target.value),
                        })
                      }
                      min={1}
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs block mb-1">
                      Price / kg
                    </label>

                    <TextInput
                      type="number"
                      value={form.pricePerKg}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          pricePerKg: Number(e.target.value),
                        })
                      }
                      min={0.01}
                      step={0.01}
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs block mb-1">
                      Min Order Kg
                    </label>

                    <TextInput
                      type="number"
                      value={form.minOrderKg}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          minOrderKg: Number(e.target.value),
                        })
                      }
                      min={1}
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs block mb-1">
                      Delivery Charge
                    </label>

                    <TextInput
                      type="number"
                      value={form.deliveryCharge}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          deliveryCharge: Number(e.target.value),
                        })
                      }
                      min={0}
                      step={0.01}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs block mb-1">
                    Description
                  </label>

                  <textarea
                    className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none"
                    value={form.description}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        description: e.target.value,
                      })
                    }
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs block mb-1">
                    Image URL
                  </label>

                  <TextInput
                    type="url"
                    value={form.image}
                    onChange={(e) =>
                      setForm({ ...form, image: e.target.value })
                    }
                  />
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={submitting}
                    onClick={() => {
                      setCreateDialogOpen(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>

                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Creating..." : "Create Batch"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          {/* Edit Batch Dialog */}
          <Dialog
            open={editingDialogOpen}
            onOpenChange={(open) => {
              if (!submitting) {
                setEditingDialogOpen(open);

                if (!open) {
                  resetForm();
                }
              }
            }}
          >
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Edit Harvest Batch</DialogTitle>

                <DialogDescription>
                  Update your harvest batch information.
                </DialogDescription>
              </DialogHeader>

              {formError && (
                <p className="text-sm text-error">{formError}</p>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs block mb-1">Title</label>

                  <TextInput
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="text-xs block mb-1">District</label>

                  <select
                    value={form.district}
                    onChange={(e) =>
                      setForm({ ...form, district: e.target.value })
                    }
                    className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
                    required
                  >
                    <option value="">Select a district</option>
                    {districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                    {districtsLoading && (
                      <option value="" disabled>
                        Loading districts...
                      </option>
                    )}
                    {districtsError && (
                      <option value="" disabled>
                        Failed to load districts
                      </option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="text-xs block mb-1">
                    Harvest Date
                  </label>

                  <TextInput
                    type="date"
                    value={form.harvestDate}
                    onChange={(e) =>
                      setForm({ ...form, harvestDate: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="text-xs block mb-1">
                    Price / kg
                  </label>

                  <TextInput
                    type="number"
                    value={form.pricePerKg}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        pricePerKg: Number(e.target.value),
                      })
                    }
                    min={0.01}
                    step={0.01}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs block mb-1">
                    Min Order Kg
                  </label>

                  <TextInput
                    type="number"
                    value={form.minOrderKg}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        minOrderKg: Number(e.target.value),
                      })
                    }
                    min={1}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs block mb-1">
                    Delivery Charge
                  </label>

                  <TextInput
                    type="number"
                    value={form.deliveryCharge}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        deliveryCharge: Number(e.target.value),
                      })
                    }
                    min={0}
                    step={0.01}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs block mb-1">
                    Description
                  </label>

                  <textarea
                    className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
                    value={form.description}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        description: e.target.value,
                      })
                    }
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs block mb-1">
                    Image URL
                  </label>

                  <TextInput
                    type="url"
                    value={form.image}
                    onChange={(e) =>
                      setForm({ ...form, image: e.target.value })
                    }
                  />
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={submitting}
                    onClick={() => {
                      setEditingDialogOpen(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>

                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Saving..." : "Save Changes"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          {/* Cancel Batch Confirmation */}
          <AlertDialog
            open={cancelDialogOpen}
            onOpenChange={(open) => {
              if (!isCancelling) {
                setCancelDialogOpen(open);

                if (!open) {
                  setCancelBatch(null);
                }
              }
            }}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Cancel Harvest Batch?
                </AlertDialogTitle>

                <AlertDialogDescription>
                  Are you sure you want to cancel &quot;
                  {cancelBatch?.title}&quot;? Associated confirmed orders
                  will be cancelled and their payment status will be set
                  to refund_pending.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel disabled={isCancelling}>
                  Keep Batch
                </AlertDialogCancel>

                <Button
                  variant="destructive"
                  disabled={isCancelling}
                  onClick={confirmCancellation}
                >
                  {isCancelling
                    ? "Cancelling..."
                    : "Confirm Cancellation"}
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {/* Delete Batch Confirmation */}
          <AlertDialog
            open={deleteDialogOpen}
            onOpenChange={(open) => {
              if (!isDeleting) {
                setDeleteDialogOpen(open);

                if (!open) {
                  setDeleteBatch(null);
                }
              }
            }}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Delete Harvest Batch?
                </AlertDialogTitle>

                <AlertDialogDescription>
                  Are you sure you want to delete &quot;
                  {deleteBatch?.title}&quot;? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel disabled={isDeleting}>
                  Keep Batch
                </AlertDialogCancel>

                <Button
                  variant="destructive"
                  disabled={isDeleting}
                  onClick={confirmDelete}
                >
                  {isDeleting ? "Deleting..." : "Confirm Delete"}
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {/* Batches List */}
          <div>
            <h2 className="font-heading text-xl font-semibold text-primary mb-4">
              My Harvest Batches
            </h2>

            {batches.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-on-surface-variant">
                  No batches yet.
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {batches.map((batch) => (
                  <Card key={batch._id}>
                    <div className="flex items-start justify-between mb-2 flex-wrap gap-2">
                      <div>
                        <h3 className="font-heading font-semibold">
                          {batch.title}
                        </h3>

                        <p className="text-xs text-on-surface-variant">
                          {batch.cropName} · {batch.district}
                        </p>
                      </div>

                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          batch.status === "open"
                            ? "bg-success-container text-on-success-container"
                            : "bg-surface-container-low text-on-surface-variant"
                        }`}
                      >
                        {batch.status}
                      </span>
                    </div>

                    <div className="text-sm text-on-surface-variant space-y-1 mb-3">
                      <p>
                        Price: ৳{batch.pricePerKg}/kg · Min:{" "}
                        {batch.minOrderKg} kg
                      </p>

                      <p>
                        Sold: {batch.totalKg - batch.availableKg} /{" "}
                        {batch.totalKg} kg
                      </p>

                      <p>
                        Harvest: {batch.harvestDate.split("T")[0]}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {batch.status === "open" && user.isVerified && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => startEdit(batch)}
                        >
                          <Edit2 className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                      )}

                      {validTransitions[batch.status]?.map((next) => (
                        <Button
                          key={next}
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleStatusChange(batch, next)
                          }
                        >
                          {next === "dispatched" && "Dispatch"}
                          {next === "cancelled" && "Cancel"}
                          {next === "delivered" && "Mark Delivered"}
                        </Button>
                      ))}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleOrders(batch)}
                      >
                        <List className="w-3 h-3 mr-1" />
                        Orders

                        {openOrdersFor === batch._id ? (
                          <ChevronUp className="w-3 h-3 ml-1" />
                        ) : (
                          <ChevronDown className="w-3 h-3 ml-1" />
                        )}
                      </Button>

                      {batch.status === "open" && user.isVerified && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(batch)}
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          Delete
                        </Button>
                      )}
                    </div>

                    {/* Orders for this batch */}
                    {openOrdersFor === batch._id && (
                      <div className="mt-4 border-t border-outline-variant/60 pt-4">
                        <h3 className="font-heading text-sm font-semibold text-primary mb-2">
                          Orders Received
                        </h3>

                        {ordersLoading[batch._id] ? (
                          <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                            <Loader2 className="animate-spin w-4 h-4" />
                            Loading orders...
                          </div>
                        ) : (ordersByBatch[batch._id] || []).length ===
                          0 ? (
                          <p className="text-xs text-on-surface-variant">
                            No orders for this batch.
                          </p>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs mt-1">
                              <thead className="bg-surface-container-low">
                                <tr>
                                  <th className="p-2 text-left text-on-surface-variant">
                                    Tran ID
                                  </th>

                                  <th className="p-2 text-left text-on-surface-variant">
                                    Buyer
                                  </th>

                                  <th className="p-2 text-left text-on-surface-variant">
                                    Qty
                                  </th>

                                  <th className="p-2 text-left text-on-surface-variant">
                                    Amount
                                  </th>

                                  <th className="p-2 text-left text-on-surface-variant">
                                    Order Status
                                  </th>

                                  <th className="p-2 text-left text-on-surface-variant">
                                    Payment
                                  </th>
                                </tr>
                              </thead>

                              <tbody>
                                {(ordersByBatch[batch._id] || []).map(
                                  (order) => (
                                    <tr
                                      key={order._id}
                                      className="border-t border-outline-variant/60"
                                    >
                                      <td className="p-2 font-mono">
                                        {order.tranId}
                                      </td>

                                      <td className="p-2">
                                        {order.buyerName ||
                                          order.buyerEmail}
                                      </td>

                                      <td className="p-2">
                                        {order.quantityKg} kg
                                      </td>

                                      <td className="p-2 font-semibold">
                                        ৳{order.totalAmount}
                                      </td>

                                      <td className="p-2">
                                        {order.status}
                                      </td>

                                      <td className="p-2">
                                        {order.paymentStatus}
                                      </td>
                                    </tr>
                                  )
                                )}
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
    </>
  );
}
