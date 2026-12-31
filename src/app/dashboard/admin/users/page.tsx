"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isVerified: boolean;
  createdAt: string;
  district?: string | null;
}

export default function AdminUsersPage() {
  const { user, isLoading } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    (async () => {
      try {
        const res = await apiRequest<{ success: boolean; data: { users: User[]; total: number } }>(
          "/api/admin/users"
        );
        setUsers(res?.data?.users || []);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message || "Failed to load users");
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const verifyOperator = async (id: string, isVerified: boolean) => {
    try {
      await apiRequest(`/api/admin/users/${id}/verify`, {
        method: "PATCH",
        body: { isVerified },
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, isVerified } : u))
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || "Failed to update verification");
    }
  };

  if (isLoading) return <div className="p-8">Loading...</div>;
  if (!user || user.role !== "admin") return <div className="p-8">Redirecting to your dashboard...</div>;

  return (
    <>
      <h1 className="text-2xl font-bold text-primary mb-4">Manage Users</h1>

      {loading ? (
        <div className="flex items-center gap-2 text-on-surface-variant">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading...
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>
      ) : (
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
          {users.length === 0 && (
            <div className="p-6 text-center text-on-surface-variant">No users.</div>
          )}
        </div>
      )}
    </>
  );
}
