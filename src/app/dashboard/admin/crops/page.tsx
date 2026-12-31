"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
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
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, Plus, Edit2, Trash2 } from "lucide-react";

interface Crop {
  _id: string;
  name: string;
  category: string;
  image: string;
  season?: string;
  description?: string;
  isActive: boolean;
}

const CROP_CATEGORIES = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"];

export default function AdminCropsPage() {
  const { user, isLoading } = useAuth();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const [cropDialogOpen, setCropDialogOpen] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteCropId, setDeleteCropId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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
    setCropDialogOpen(true);
  };

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    (async () => {
      try {
        const res = await apiRequest<{ success: boolean; data: { crops: Crop[] } }>("/api/crops");
        setCrops(Array.isArray(res?.data?.crops) ? res.data.crops : []);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message || "Failed to load crops");
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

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
      setCropDialogOpen(false);
      resetCropForm();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setCropError(message || "Failed to save crop");
    } finally {
      setCropSubmitting(false);
    }
  };

  const openDeleteDialog = (id: string) => {
    setDeleteCropId(id);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteCrop = async () => {
    if (!deleteCropId) return;
    setIsDeleting(true);
    try {
      await apiRequest(`/api/crops/${deleteCropId}`, { method: "DELETE" });
      setCrops((prev) => prev.filter((c) => c._id !== deleteCropId));
      setDeleteDialogOpen(false);
      setDeleteCropId(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || "Failed to delete crop");
    } finally {
      setIsDeleting(false);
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
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || "Failed to update crop");
    }
  };

  if (isLoading) return <div className="p-8">Loading...</div>;
  if (!user || user.role !== "admin") return <div className="p-8">Redirecting to your dashboard...</div>;

  return (
    <>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-primary">Manage Crops</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Add, edit, activate, or deactivate crops in the master list.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-2 p-8 text-on-surface-variant">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading crops...</span>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm flex items-center gap-2 mb-6">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold text-primary">Crop Management</h2>
            <Button
              onClick={() => setCropDialogOpen((v) => !v)}
              className="bg-secondary text-white hover:bg-[#1b4332]"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-1" /> Add Crop
            </Button>
          </div>

          {/* Add/Edit Crop Dialog */}
          <Dialog
            open={cropDialogOpen}
            onOpenChange={(open) => {
              if (!cropSubmitting) {
                setCropDialogOpen(open);
                if (!open) {
                  resetCropForm();
                }
              }
            }}
          >
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>
                  {editingCrop ? "Edit Crop" : "Add Crop"}
                </DialogTitle>
                <DialogDescription>
                  {editingCrop ? "Modify the crop details" : "Add a new crop to the master list"}
                </DialogDescription>
              </DialogHeader>

              {cropError && (
                <p className="text-sm text-red-600 mb-4">{cropError}</p>
              )}

              <form onSubmit={handleCropSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-primary mb-1">Name</label>
                  <input
                    type="text"
                    value={cropForm.name}
                    onChange={(e) => setCropForm({ ...cropForm, name: e.target.value })}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-primary mb-1">Category</label>
                    <select
                      value={cropForm.category}
                      onChange={(e) => setCropForm({ ...cropForm, category: e.target.value })}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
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
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-primary mb-1">Season</label>
                  <input
                    type="text"
                    value={cropForm.season}
                    onChange={(e) => setCropForm({ ...cropForm, season: e.target.value })}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-primary mb-1">Description</label>
                  <textarea
                    value={cropForm.description}
                    onChange={(e) => setCropForm({ ...cropForm, description: e.target.value })}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    rows={2}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={cropForm.isActive}
                    onChange={(e) => setCropForm({ ...cropForm, isActive: e.target.checked })}
                    id="isActive"
                    className="rounded border-input"
                  />
                  <label htmlFor="isActive" className="text-sm text-primary">
                    Active
                  </label>
                </div>

                <DialogFooter className="justify-end gap-3">
                  <DialogClose asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={cropSubmitting}
                    >
                      Close
                    </Button>
                  </DialogClose>
                  <Button
                    type="submit"
                    disabled={cropSubmitting}
                    className="bg-secondary text-white hover:bg-[#1b4332]"
                  >
                    {cropSubmitting ? "Saving..." : editingCrop ? "Update Crop" : "Create Crop"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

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
                      <Button size="sm" variant="outline" onClick={() => openDeleteDialog(c._id)}>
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

          {/* Delete Crop Confirmation */}
          <AlertDialog
            open={deleteDialogOpen}
            onOpenChange={(open) => {
              if (!isDeleting) {
                setDeleteDialogOpen(open);
                if (!open) {
                  setDeleteCropId(null);
                }
              }
            }}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Crop?</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this crop? This action cannot be
                  undone. A crop used by any batch cannot be deleted.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isDeleting}>
                  Cancel
                </AlertDialogCancel>
                <Button
                  variant="destructive"
                  disabled={isDeleting}
                  onClick={confirmDeleteCrop}
                >
                  {isDeleting ? "Deleting..." : "Confirm Delete"}
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </>
  );
}
