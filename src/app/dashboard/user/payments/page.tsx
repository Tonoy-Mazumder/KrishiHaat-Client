import Link from "next/link";

/**
 * Canonical Payment History route (docs/00 L231, L282).
 * Route and navigation destination only — payment history list is added in a later phase.
 */
export default function UserPaymentsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-heading font-semibold text-primary">
          Payment History
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your payment records will be listed here.
        </p>
      </div>

      <div className="rounded-lg border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">
          The payment history page route is set up and ready for your payment
          records.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/dashboard/user"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Back to Dashboard Overview
          </Link>
          <Link
            href="/dashboard/user/orders"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            Go to My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
