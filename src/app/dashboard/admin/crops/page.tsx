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
    setShowCropForm(true);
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
      setShowCropForm(false);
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
      <h1 className="text-2xl font-bold text-primary mb-4">Manage Crops</h1>

      {loading ? (
        <div className="flex items-center gap-2 text-on-surface-variant">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading...
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>
      ) : (
        <>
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
