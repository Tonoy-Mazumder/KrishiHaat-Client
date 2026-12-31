"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import { Loader2, Package, RefreshCw } from "lucide-react";

interface Order {
  _id: string;
  batchTitle: string;
  cropName: string;
  image: string;
  farmName: string;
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

type StatusFilter =
  | "all"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "cancelled"
  | "failed";

// Filters required by docs/00 L281. Pending orders are visible under "All".
const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
];

const PAGE_LIMIT = 9;

function formatHarvestDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getOrderStatusBadge(status: string): {
  label: string;
  className: string;
} {
  switch (status) {
    case "pending":
      return { label: "Pending", className: "bg-amber-100 text-amber-800" };
    case "confirmed":
      return { label: "Confirmed", className: "bg-primary/10 text-primary" };
    case "dispatched":
      return { label: "Dispatched", className: "bg-orange-100 text-orange-800" };
    case "delivered":
      return { label: "Delivered", className: "bg-green-100 text-green-800" };
    case "failed":
      return { label: "Failed", className: "bg-red-100 text-red-800" };
    case "cancelled":
      return { label: "Cancelled", className: "bg-purple-100 text-purple-800" };
    default:
      return {
        label: status || "Unknown",
        className: "bg-gray-100 text-gray-800",
      };
  }
}

function getPaymentStatusBadge(paymentStatus: string): {
  label: string;
  className: string;
} {
  switch (paymentStatus) {
    case "paid":
      return { label: "Paid", className: "bg-green-100 text-green-800" };
    case "unpaid":
      return { label: "Unpaid", className: "bg-amber-100 text-amber-800" };
    case "refund_pending":
      return {
        label: "Refund Pending",
        className: "bg-orange-100 text-orange-800",
      };
    case "refunded":
      return {
        label: "Refunded",
        className: "bg-purple-100 text-purple-800",
      };
    default:
      return {
        label: paymentStatus || "Unknown",
        className: "bg-gray-100 text-gray-800",
      };
  }
}

function OrderThumbnail({ order }: { order: Order }) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const showImage = Boolean(order.image) && failedImage !== order.image;

  if (showImage && order.image) {
    return (
      <Image
        src={order.image}
        alt={order.batchTitle || order.cropName || "Batch image"}
        width={56}
        height={56}
        unoptimized
        loading="eager"
        onError={() => setFailedImage(order.image)}
        className="h-14 w-14 shrink-0 rounded-md border border-border bg-muted object-cover"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground"
    >
      <Package size={20} />
    </div>
  );
}

export default function UserOrdersPage() {
  const { user, isLoading: isAuthLoading } = useAuth();

  const [selectedFilter, setSelectedFilter] = useState<StatusFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || user.role !== "user") return;

    let cancelled = false;

    (async () => {
      try {
        const statusQuery =
          selectedFilter === "all" ? "" : `&status=${selectedFilter}`;
        const response = await apiRequest<OrdersResponse>(
          `/api/orders/my?page=${currentPage}&limit=${PAGE_LIMIT}${statusQuery}`
        );
        if (cancelled) return;

        const fetchedOrders = response?.data?.orders || [];
        setOrders(fetchedOrders);
        setTotal(response?.data?.total ?? fetchedOrders.length);
        setTotalPages(
          response?.data?.totalPages ??
            Math.ceil((response?.data?.total ?? fetchedOrders.length) / PAGE_LIMIT)
        );
      } catch (err: unknown) {
        if (cancelled) return;
        setOrders([]);
        setTotal(0);
        setTotalPages(0);
        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong while loading your orders.";
        setError(message);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, selectedFilter, currentPage, reloadKey]);

  const handleFilterChange = (filter: StatusFilter) => {
    if (filter === selectedFilter) return;
    setIsLoading(true);
    setError(null);
    setSelectedFilter(filter);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setIsLoading(true);
    setError(null);
    setCurrentPage(page);
  };

  const handleRetry = () => {
    setError(null);
    setIsLoading(true);
    setReloadKey((key) => key + 1);
  };

  // Keep page-number buttons compact (at most 5 around the current page).
  const pageNumbers: number[] = [];
  if (totalPages > 0) {
    const startPage = Math.max(
      1,
      Math.min(currentPage - 2, totalPages - 4)
    );
    const endPage = Math.min(totalPages, startPage + 4);
    for (let page = startPage; page <= endPage; page++) {
      pageNumbers.push(page);
    }
  }

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="flex items-center gap-2">
          <Loader2 className="animate-spin" />
          <span>Loading your orders...</span>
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

  const showEmptyAll =
    !isLoading && !error && selectedFilter === "all" && total === 0 && orders.length === 0;
  const showNoResults =
    !isLoading && !error && orders.length === 0 && !showEmptyAll;
  const showResults =
    !isLoading && !error && orders.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-semibold text-primary">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track your pre-orders, harvest dates and payment status.
        </p>
      </div>

      {/* Status Filter */}
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Filter orders by status"
      >
        {FILTERS.map((filter) => {
          const isActive = selectedFilter === filter.value;
          return (
            <button
              key={filter.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleFilterChange(filter.value)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center gap-2 rounded-lg border border-border p-10">
          <Loader2 className="animate-spin" size={20} />
          <span>Loading your orders...</span>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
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

      {/* Empty State: no orders at all */}
      {showEmptyAll && (
        <div className="rounded-lg border border-border bg-card p-10 text-center">
          <Package size={48} className="mx-auto mb-4 text-muted-foreground" />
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

      {/* Empty State: filter or page matched no orders */}
      {showNoResults && (
        <div className="rounded-lg border border-border bg-card p-10 text-center">
          <Package size={48} className="mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-lg font-heading font-semibold">
            No orders match this filter.
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Try another status filter or view all of your orders.
          </p>
          <button
            type="button"
            onClick={() => {
              setIsLoading(true);
              setError(null);
              setSelectedFilter("all");
              setCurrentPage(1);
            }}
            className="mt-4 rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            Show All Orders
          </button>
        </div>
      )}

      {/* Orders List */}
      {showResults && (
        <>
          <p className="text-sm text-muted-foreground">
            Showing {orders.length} of {total}{" "}
            {total === 1 ? "order" : "orders"}
          </p>

          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-lg border border-border bg-card md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-sm">
                <thead className="bg-muted text-muted-foreground">
                  <tr>
                    <th className="p-3 text-left font-medium">Image</th>
                    <th className="p-3 text-left font-medium">Batch</th>
                    <th className="p-3 text-left font-medium">Farm</th>
                    <th className="p-3 text-left font-medium">Kg</th>
                    <th className="p-3 text-left font-medium">Total</th>
                    <th className="p-3 text-left font-medium">Harvest Date</th>
                    <th className="p-3 text-left font-medium">Order</th>
                    <th className="p-3 text-left font-medium">Payment</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => {
                    const statusBadge = getOrderStatusBadge(order.status);
                    const paymentBadge = getPaymentStatusBadge(
                      order.paymentStatus
                    );

                    return (
                      <tr
                        key={order._id}
                        className="border-t border-border hover:bg-muted/50"
                      >
                        <td className="p-3">
                          <OrderThumbnail order={order} />
                        </td>
                        <td className="p-3">
                          <div className="font-medium">
                            {order.batchTitle ||
                              order.cropName ||
                              "Unknown Batch"}
                          </div>
                          {order.batchTitle && order.cropName && (
                            <div className="text-xs text-muted-foreground">
                              {order.cropName}
                            </div>
                          )}
                        </td>
                        <td className="p-3">{order.farmName || "—"}</td>
                        <td className="p-3 whitespace-nowrap">
                          {order.quantityKg} kg
                        </td>
                        <td className="p-3 font-semibold whitespace-nowrap tabular-nums">
                          ৳{(Number(order.totalAmount) || 0).toFixed(2)}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {formatHarvestDate(order.harvestDate)}
                        </td>
                        <td className="p-3">
                          <span
                            className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
                          >
                            {statusBadge.label}
                          </span>
                        </td>
                        <td className="p-3">
                          <span
                            className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${paymentBadge.className}`}
                          >
                            {paymentBadge.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-4 md:hidden">
            {orders.map((order) => {
              const statusBadge = getOrderStatusBadge(order.status);
              const paymentBadge = getPaymentStatusBadge(order.paymentStatus);

              return (
                <div
                  key={order._id}
                  className="rounded-lg border border-border bg-card p-4"
                >
                  <div className="flex items-start gap-3">
                    <OrderThumbnail order={order} />
                    <div className="min-w-0 flex-1">
                      <h2 className="font-medium leading-snug">
                        {order.batchTitle || order.cropName || "Unknown Batch"}
                      </h2>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {order.farmName || "—"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-xs text-muted-foreground">Kg</span>
                      <p className="font-medium">{order.quantityKg} kg</p>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground">
                        Total
                      </span>
                      <p className="font-semibold tabular-nums">
                        ৳{(Number(order.totalAmount) || 0).toFixed(2)}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-xs text-muted-foreground">
                        Harvest Date
                      </span>
                      <p className="font-medium">
                        {formatHarvestDate(order.harvestDate)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
                    >
                      {statusBadge.label}
                    </span>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${paymentBadge.className}`}
                    >
                      {paymentBadge.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground sm:text-sm">
                Page {currentPage} of {totalPages}
              </p>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50 sm:text-sm"
                >
                  Previous
                </button>

                {pageNumbers.map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => handlePageChange(page)}
                    aria-current={page === currentPage ? "page" : undefined}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium sm:text-sm ${
                      page === currentPage
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:bg-muted"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50 sm:text-sm"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
