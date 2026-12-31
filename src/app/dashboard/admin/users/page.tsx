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
        credentials: "include",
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
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-primary">Manage Users</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          View users, manage roles, and verify or unverify operators.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-2 p-8 text-on-surface-variant">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading users...</span>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm flex items-center gap-2 mb-6">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden mb-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  <th className="text-left p-3 font-medium">Name</th>
                  <th className="text-left p-3 font-medium">Email</th>
                  <th className="text-left p-3 font-medium">Role</th>
                  <th className="text-left p-3 font-medium">Verified</th>
                  <th className="text-left p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/50">
                    <td className="p-3 font-medium text-foreground">{u.name}</td>
                    <td className="p-3 text-xs text-muted-foreground">{u.email}</td>
                    <td className="p-3">
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-muted text-foreground">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3">
                      {u.role === "operator" ? (
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${u.isVerified ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                          {u.isVerified ? "Verified" : "Pending"}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">N/A</span>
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
          {users.length === 0 && (
            <div className="p-6 text-center text-muted-foreground">No users.</div>
          )}
        </div>
      )}
    </>
  );
}
