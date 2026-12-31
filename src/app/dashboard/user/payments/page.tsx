"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import { Loader2, CreditCard, RefreshCw } from "lucide-react";

interface Payment {
  id: string;
  tranId: string;
  gateway: string;
  amount: number;
  currency: string;
  status: string;
  gatewayStatus: string | null;
  paymentMethod: string | null;
  batchTitle: string | null;
  cropName: string;
  createdAt: string;
}

interface PaymentsResponse {
  data: {
    payments: Payment[];
    total: number;
    page: number;
    totalPages: number;
  };
}

const PAGE_LIMIT = 9;

function formatPaymentDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getPaymentStatusBadge(status: string): {
  label: string;
  className: string;
} {
  switch (status) {
    case "VALID":
      return { label: "Valid", className: "bg-green-100 text-green-800" };
    case "FAILED":
      return { label: "Failed", className: "bg-red-100 text-red-800" };
    case "CANCELLED":
      return { label: "Cancelled", className: "bg-gray-100 text-gray-800" };
    default:
      return {
        label: status || "Unknown",
        className: "bg-gray-100 text-gray-800",
      };
  }
}

function getPaymentMethod(payment: Payment): string {
  if (payment.paymentMethod) return payment.paymentMethod;
  if (payment.gateway === "stripe") return "Stripe";
  return payment.gateway || "—";
}

export default function UserPaymentsPage() {
  const { user, isLoading: isAuthLoading } = useAuth();

  const [currentPage, setCurrentPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || user.role !== "user") return;

    let cancelled = false;

    (async () => {
      try {
        const response = await apiRequest<PaymentsResponse>(
          `/api/payments/my?page=${currentPage}&limit=${PAGE_LIMIT}`
        );
        if (cancelled) return;

        const fetchedPayments = response?.data?.payments || [];
        setPayments(fetchedPayments);
        setTotal(response?.data?.total ?? fetchedPayments.length);
        setTotalPages(
          response?.data?.totalPages ??
            Math.ceil((response?.data?.total ?? fetchedPayments.length) / PAGE_LIMIT)
        );
      } catch (err: unknown) {
        if (cancelled) return;
        setPayments([]);
        setTotal(0);
        setTotalPages(0);
        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong while loading your payment history.";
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
  }, [user, currentPage, reloadKey]);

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

  const pageNumbers: number[] = [];
  if (totalPages > 0) {
    const startPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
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
          <span>Loading your payment history...</span>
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

  const showEmpty = !isLoading && !error && total === 0 && payments.length === 0;
  const showResults = !isLoading && !error && payments.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-semibold text-primary">
          Payment History
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View your payment records and transaction details.
        </p>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center gap-2 rounded-lg border border-border p-10">
          <Loader2 className="animate-spin" size={20} />
          <span>Loading your payment history...</span>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-5 text-red-800">
          <h2 className="font-semibold">Unable to load your payment history</h2>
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

      {/* Empty State */}
      {showEmpty && (
        <div className="rounded-lg border border-border bg-card p-10 text-center">
          <CreditCard size={48} className="mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-heading font-semibold">
            You have no payment records yet.
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Payments will appear here after you complete a checkout.
          </p>
          <Link
            href="/dashboard/user/orders"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Go to My Orders
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}

      {/* Payments List */}
      {showResults && (
        <>
          <p className="text-sm text-muted-foreground">
            Showing {payments.length} of {total}{" "}
            {total === 1 ? "payment" : "payments"}
          </p>

          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-lg border border-border bg-card md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="bg-muted text-muted-foreground">
                  <tr>
                    <th className="p-3 text-left font-medium">Crop / Batch</th>
                    <th className="p-3 text-left font-medium">Amount</th>
                    <th className="p-3 text-left font-medium">Transaction ID</th>
                    <th className="p-3 text-left font-medium">Method</th>
                    <th className="p-3 text-left font-medium">Status</th>
                    <th className="p-3 text-left font-medium">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((payment) => {
                    const statusBadge = getPaymentStatusBadge(payment.status);
                    const name =
                      payment.batchTitle || payment.cropName || "—";

                    return (
                      <tr
                        key={payment.id}
                        className="border-t border-border hover:bg-muted/50"
                      >
                        <td className="p-3">
                          <div className="font-medium">{name}</div>
                          {payment.batchTitle && payment.cropName && payment.batchTitle !== payment.cropName && (
                            <div className="text-xs text-muted-foreground">
                              {payment.cropName}
                            </div>
                          )}
                        </td>
                        <td className="p-3 font-semibold whitespace-nowrap tabular-nums">
                          {payment.currency} {(Number(payment.amount) || 0).toFixed(2)}
                        </td>
                        <td className="p-3 font-mono text-xs whitespace-nowrap">
                          {payment.tranId}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {getPaymentMethod(payment)}
                        </td>
                        <td className="p-3">
                          <span
                            className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
                          >
                            {statusBadge.label}
                          </span>
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {formatPaymentDate(payment.createdAt)}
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
            {payments.map((payment) => {
              const statusBadge = getPaymentStatusBadge(payment.status);
              const name = payment.batchTitle || payment.cropName || "—";

              return (
                <div
                  key={payment.id}
                  className="rounded-lg border border-border bg-card p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-medium leading-snug">{name}</h2>
                    <span
                      className={`inline-block shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
                    >
                      {statusBadge.label}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-xs text-muted-foreground">Amount</span>
                      <p className="font-semibold tabular-nums">
                        {payment.currency} {(Number(payment.amount) || 0).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground">Method</span>
                      <p className="font-medium">{getPaymentMethod(payment)}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-xs text-muted-foreground">
                        Transaction ID
                      </span>
                      <p className="font-mono text-xs break-all">{payment.tranId}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-xs text-muted-foreground">Date</span>
                      <p className="font-medium">
                        {formatPaymentDate(payment.createdAt)}
                      </p>
                    </div>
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
