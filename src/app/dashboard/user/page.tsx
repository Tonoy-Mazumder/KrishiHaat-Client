"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import {
  Loader2,
  Package,
  CheckCircle2,
  Truck,
  Clock,
  RefreshCw,
} from "lucide-react";
import { StatCard } from "@/components/ui/card";

interface Order {
  _id: string;
  batchTitle: string;
  cropName: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
}

interface OrdersResponse {
  data: {
    orders: Order[];
    total: number;
  };
}

const PAGE_LIMIT = 50;

export default function UserDashboardPage() {
  const { user, isLoading: isAuthLoading } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async (page: number = 1) => {
    setIsLoadingOrders(true);
    setError(null);

    try {
      const response = await apiRequest<OrdersResponse>(
        `/api/orders/my?page=${page}&limit=${PAGE_LIMIT}`
      );

      const fetchedOrders = response?.data?.orders || [];

      setOrders(fetchedOrders);
      setTotalOrders(response?.data?.total ?? fetchedOrders.length);
      setCurrentPage(page);
    } catch (err: unknown) {
      console.error("Failed to load buyer orders:", err);

      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while loading your orders.";

      setError(message);
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  // Initial load (setState runs after the first await, plus cancellation).
  useEffect(() => {
    if (!user || user.role !== "user") return;

    let cancelled = false;

    (async () => {
      try {
        const response = await apiRequest<OrdersResponse>(
          `/api/orders/my?page=1&limit=${PAGE_LIMIT}`
        );
        if (cancelled) return;

        const fetchedOrders = response?.data?.orders || [];
        setOrders(fetchedOrders);
        setTotalOrders(response?.data?.total ?? fetchedOrders.length);
        setCurrentPage(1);
      } catch (err: unknown) {
        if (cancelled) return;
        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong while loading your orders.";
        setError(message);
      } finally {
        if (!cancelled) {
          setIsLoadingOrders(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const activeOrders = orders.filter(
    (order) =>
      order.status === "pending" ||
      order.status === "confirmed" ||
      order.status === "dispatched"
  ).length;

  const totalKg = orders.reduce(
    (sum, order) => sum + (order.quantityKg || 0),
    0
  );

  const totalSpent = orders.reduce(
    (sum, order) => sum + (order.totalAmount || 0),
    0
  );

  const isEmpty = orders.length === 0 && totalOrders === 0;

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="flex items-center gap-2">
          <Loader2 className="animate-spin" />
          <span>Loading your dashboard...</span>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "user") {
    return <p className="p-4 text-muted-foreground">Redirecting to your dashboard...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-semibold text-primary">
          Buyer Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your orders and track your purchases.
        </p>
      </div>

      {/* Loading State */}
      {isLoadingOrders && (
        <div className="flex items-center justify-center gap-2 rounded-lg border border-border p-10">
          <Loader2 className="animate-spin" size={20} />
          <span>Loading your orders...</span>
        </div>
      )}

      {/* Error State */}
      {!isLoadingOrders && error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-5 text-red-800">
          <h2 className="font-semibold">
            Unable to load your orders
          </h2>

          <p className="mt-1 text-sm">{error}</p>

          <button
            type="button"
            onClick={() => void fetchOrders(currentPage)}
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoadingOrders && !error && isEmpty && (
        <div className="rounded-lg border border-border bg-card p-10 text-center">
          <Package
            size={48}
            className="mx-auto mb-4 text-muted-foreground"
          />

          <h2 className="text-xl font-heading font-semibold">
            You haven&apos;t placed any orders yet.
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Browse available harvest batches and place a pre-order.
          </p>

          <Link
            href="/batches"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Browse Harvest Batches
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}

      {/* Dashboard Content */}
      {!isLoadingOrders && !error && !isEmpty && (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Orders"
              value={String(totalOrders)}
              icon={<Package size={16} />}
            />

            <StatCard
              label="Active Orders (Loaded)"
              value={String(activeOrders)}
              icon={<Clock size={16} />}
            />

            <StatCard
              label="Purchased (Loaded)"
              value={`${totalKg} kg`}
              icon={<Truck size={16} />}
            />

            <StatCard
              label="Spent (Loaded)"
              value={`৳${totalSpent.toFixed(2)}`}
              icon={<CheckCircle2 size={16} />}
            />
          </div>

          <p className="text-xs text-muted-foreground">
            Total Orders shows your overall order count. Other statistics
            are calculated from the orders currently loaded.
          </p>

          {/* My Orders */}
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="border-b border-border p-4">
              <h2 className="font-heading font-semibold">
                My Orders
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Your recent orders and payment information.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-sm">
                <thead className="bg-muted text-muted-foreground">
                  <tr>
                    <th className="p-3 text-left">Batch</th>
                    <th className="p-3 text-left">Quantity</th>
                    <th className="p-3 text-left">Amount</th>
                    <th className="p-3 text-left">Status</th>
                    <th className="p-3 text-left">Payment</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => (
                    <tr
                      key={order._id}
                      className="border-t border-border hover:bg-muted/50"
                    >
                      <td className="p-3">
                        <div className="font-medium">
                          {order.batchTitle || order.cropName || "Unknown Batch"}
                        </div>
                      </td>

                      <td className="p-3">
                        {order.quantityKg} kg
                      </td>

                      <td className="p-3 font-semibold">
                        ৳{(order.totalAmount || 0).toFixed(2)}
                      </td>

                      <td className="p-3">
                        <span
                          className={`inline-block rounded px-2 py-1 text-xs font-medium ${
                            order.status === "pending"
                              ? "bg-amber-100 text-amber-800"
                              : order.status === "confirmed"
                                ? "bg-primary/10 text-primary"
                                : order.status === "dispatched"
                                  ? "bg-orange-100 text-orange-800"
                                  : order.status === "delivered"
                                    ? "bg-green-100 text-green-800"
                                    : order.status === "failed"
                                      ? "bg-red-100 text-red-800"
                                      : order.status === "cancelled"
                                        ? "bg-purple-100 text-purple-800"
                                        : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className="p-3">
                        {order.paymentStatus === "paid"
                          ? "Paid"
                          : order.paymentStatus === "unpaid"
                            ? "Unpaid"
                            : order.paymentStatus === "refund_pending"
                              ? "Refund Pending"
                              : order.paymentStatus || "Unknown"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
