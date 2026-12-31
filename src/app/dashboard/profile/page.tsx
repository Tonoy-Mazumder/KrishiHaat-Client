"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { BANGLADESH_DISTRICTS } from "@/lib/districts";
import { setAuth, getToken, type UserRole } from "@/lib/auth";
import { Loader2, User, ShieldCheck, Phone, MapPin, Building2, Image as ImageIcon } from "lucide-react";

interface Profile {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  phone?: string | null;
  district?: string | null;
  address?: string | null;
  farmName?: string | null;
  isVerified: boolean;
}

export default function ProfilePage() {
  const { user, isLoading, setUser } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Editable fields
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [farmName, setFarmName] = useState("");

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const res = await apiRequest<{ success: boolean; data: { user: Profile } }>("/api/users/me");
        const p = res?.data?.user;
        if (!p) throw new Error("Failed to load profile.");
        setProfile(p);
        setName(p.name || "");
        setImage(p.image || "");
        setPhone(p.phone || "");
        setDistrict(p.district || "");
        setAddress(p.address || "");
        setFarmName(p.farmName || "");
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  if (isLoading) return <div className="p-4 text-muted-foreground">Loading...</div>;
  if (!user) return <div className="p-4 text-muted-foreground">Redirecting to login...</div>;

  const isOperator = user.role === "operator";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSuccess("");
    setSaving(true);
    try {
      const body: Record<string, unknown> = {
        name: name.trim(),
        image: image.trim() ? image.trim() : null,
        phone: phone.trim(),
        district: district || undefined,
        address: address.trim() ? address.trim() : undefined,
      };
      if (isOperator) body.farmName = farmName.trim();

      const res = await apiRequest<{ success: boolean; data: { user: Profile } }>("/api/users/profile", {
        method: "PATCH",
        body,
        credentials: "include",
      });
      const updated = res?.data?.user;
      if (!updated) throw new Error("Failed to update profile.");
      setProfile(updated);
      setSuccess("Profile updated successfully.");

      // Keep localStorage and auth state in sync with the new profile.
      const token = getToken();
      if (token) setAuth(token, updated);
      setUser(updated);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <h1 className="text-2xl font-bold text-primary mb-4">My Profile</h1>

      {loading ? (
        <div className="flex items-center gap-2 text-on-surface-variant">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading profile...
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Read-only info card */}
          <div className="bg-white rounded-2xl border border-[#e8f3ec] p-6 shadow-sm">
            <h2 className="text-lg font-bold text-primary mb-4">Account Info</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-on-surface-variant">
                <User className="w-4 h-4" />
                <span className="font-medium text-primary">{profile?.name}</span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant">
                <ShieldCheck className="w-4 h-4" />
                <span>{profile?.email}</span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant">
                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-surface-container-low text-primary">
                  {profile?.role}
                </span>
                {profile?.role === "operator" && (
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${profile?.isVerified ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                    {profile?.isVerified ? "Verified" : "Pending"}
                  </span>
                )}
              </div>
              {profile?.phone && (
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <Phone className="w-4 h-4" />
                  <span>{profile.phone}</span>
                </div>
              )}
              {profile?.district && (
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <MapPin className="w-4 h-4" />
                  <span>{profile.district}</span>
                </div>
              )}
              {profile?.farmName && (
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <Building2 className="w-4 h-4" />
                  <span>{profile.farmName}</span>
                </div>
              )}
              {profile?.image && (
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <ImageIcon className="w-4 h-4" />
                  <a href={profile.image} target="_blank" rel="noreferrer" className="text-secondary hover:underline break-all">
                    View image
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Edit form */}
          <div className="md:col-span-2 bg-white rounded-2xl border border-[#e8f3ec] p-6 shadow-sm">
            <h2 className="text-lg font-bold text-primary mb-4">Edit Profile</h2>
            <p className="text-sm text-on-surface-variant mb-4">
              Email, role and verification status cannot be changed here.
            </p>
            {formError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm mb-4">{formError}</div>
            )}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-3 text-sm mb-4">{success}</div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-primary mb-1">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-primary mb-1">Image URL</label>
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-primary mb-1">Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  placeholder="01XXXXXXXXX"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-primary mb-1">District</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                >
                  <option value="">Select a district</option>
                  {BANGLADESH_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-primary mb-1">Address</label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  rows={2}
                />
              </div>
              {isOperator && (
                <div>
                  <label className="block text-sm font-medium text-primary mb-1">Farm Name</label>
                  <input
                    type="text"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
              )}
              <Button type="submit" disabled={saving} className="bg-secondary text-white hover:bg-[#1b4332]">
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
