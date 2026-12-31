"use client";

import { useEffect, useState } from "react";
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
  harvestDate: string;
}

interface OrdersResponse {
  data: {
    orders: Order[];
    total: number;
    page: number;
    totalPages: number;
  };
}

const PAGE_LIMIT = 100;
const RECENT_ORDERS_LIMIT = 5;

/**
 * Fetches every page of the buyer's orders so statistics are never computed
 * from a partial page. Throws if the API returns fewer records than `total`.
 */
async function fetchAllOrders(): Promise<{ orders: Order[]; total: number }> {
  const firstResponse = await apiRequest<OrdersResponse>(
    `/api/orders/my?page=1&limit=${PAGE_LIMIT}`
  );

  const allOrders = [...(firstResponse?.data?.orders || [])];
  const total = firstResponse?.data?.total ?? allOrders.length;
  const totalPages =
    firstResponse?.data?.totalPages ?? Math.ceil(total / PAGE_LIMIT);

  for (let page = 2; page <= totalPages && allOrders.length < total; page++) {
    const nextResponse = await apiRequest<OrdersResponse>(
      `/api/orders/my?page=${page}&limit=${PAGE_LIMIT}`
    );
    const pageOrders = nextResponse?.data?.orders || [];
    if (pageOrders.length === 0) break;
    allOrders.push(...pageOrders);
  }

  if (allOrders.length < total) {
    throw new Error(
      "Only some of your orders could be loaded. Please try again so your totals can be calculated correctly."
    );
  }

  return { orders: allOrders, total };
}

/**
 * Paid orders that are still valid purchases:
 * pending/unpaid, failed, and cancelled (refund_pending/refunded) orders are excluded.
 */
function isPurchasedOrder(order: Order): boolean {
  const isPaidActiveStatus =
    order.status === "confirmed" ||
    order.status === "dispatched" ||
    order.status === "delivered";
  return isPaidActiveStatus && order.paymentStatus === "paid";
}

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "pending":
      return "bg-amber-100 text-amber-800";
    case "confirmed":
      return "bg-primary/10 text-primary";
    case "dispatched":
      return "bg-orange-100 text-orange-800";
    case "delivered":
      return "bg-green-100 text-green-800";
    case "failed":
      return "bg-red-100 text-red-800";
    case "cancelled":
      return "bg-purple-100 text-purple-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

export default function UserDashboardPage() {
  const { user, isLoading: isAuthLoading } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user || user.role !== "user") return;

    let cancelled = false;

    (async () => {
      try {
        const data = await fetchAllOrders();
        if (cancelled) return;

        setOrders(data.orders);
        setTotalOrders(data.total);
      } catch (err: unknown) {
        if (cancelled) return;
        setOrders([]);
        setTotalOrders(0);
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
  }, [user, reloadKey]);

  const handleRetry = () => {
    setError(null);
    setIsLoadingOrders(true);
    setReloadKey((key) => key + 1);
  };

  // Active Orders per docs/00 L280: confirmed + dispatched only.
  const activeOrders = orders.filter(
    (order) => order.status === "confirmed" || order.status === "dispatched"
  ).length;

  const purchasedOrders = orders.filter(isPurchasedOrder);

  const totalKg = purchasedOrders.reduce(
    (sum, order) => sum + (Number(order.quantityKg) || 0),
    0
  );

  const totalSpent = purchasedOrders.reduce(
    (sum, order) => sum + (Number(order.totalAmount) || 0),
    0
  );

  // Avoid floating point display artifacts like 0.30000000000000004 kg.
  const totalKgRounded = Math.round(totalKg * 100) / 100;

  const isEmpty = totalOrders === 0 && orders.length === 0;
  const recentOrders = orders.slice(0, RECENT_ORDERS_LIMIT);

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
    return (
      <p className="p-4 text-muted-foreground">
        Redirecting to your dashboard...
      </p>
    );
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
          <h2 className="font-semibold">Unable to load your orders</h2>

          <p className="mt-1 text-sm">{error}</p>

          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* Loaded State */}
      {!isLoadingOrders && !error && (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-lg bg-card">
              <StatCard
                label="Total Orders"
                value={String(totalOrders)}
                hint="All orders placed"
                icon={<Package size={16} />}
              />
            </div>

            <div className="rounded-lg bg-card">
              <StatCard
                label="Active Orders"
                value={String(activeOrders)}
                hint="Confirmed + dispatched"
                icon={<Clock size={16} />}
              />
            </div>

            <div className="rounded-lg bg-card">
              <StatCard
                label="Total Kg Purchased"
                value={`${totalKgRounded} kg`}
                hint="Paid orders (excl. cancelled)"
                icon={<Truck size={16} />}
              />
            </div>

            <div className="rounded-lg bg-card">
              <StatCard
                label="Total Spent (BDT)"
                value={`৳${totalSpent.toFixed(2)}`}
                hint="Paid orders (excl. cancelled)"
                icon={<CheckCircle2 size={16} />}
              />
            </div>
          </div>

          {/* Empty State */}
          {isEmpty && (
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

          {/* Recent My Orders Preview (keeps existing overview table layout) */}
          {!isEmpty && (
            <div className="overflow-hidden rounded-lg border border-border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
                <div>
                  <h2 className="font-heading font-semibold">My Orders</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Your recent orders and payment information.
                  </p>
                </div>
                <Link
                  href="/dashboard/user/orders"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  View All Orders →
                </Link>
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
                    {recentOrders.map((order) => (
                      <tr
                        key={order._id}
                        className="border-t border-border hover:bg-muted/50"
                      >
                        <td className="p-3">
                          <div className="font-medium">
                            {order.batchTitle || order.cropName || "Unknown Batch"}
                          </div>
                        </td>

                        <td className="p-3">{order.quantityKg} kg</td>

                        <td className="p-3 font-semibold">
                          ৳{(Number(order.totalAmount) || 0).toFixed(2)}
                        </td>

                        <td className="p-3">
                          <span
                            className={`inline-block rounded px-2 py-1 text-xs font-medium capitalize ${getStatusBadgeClass(
                              order.status
                            )}`}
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
                                : order.paymentStatus === "refunded"
                                  ? "Refunded"
                                  : order.paymentStatus || "Unknown"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
