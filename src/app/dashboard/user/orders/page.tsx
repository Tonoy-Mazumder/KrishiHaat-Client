import Link from "next/link";

/**
 * Canonical My Orders route (docs/00 L231, L281).
 * Route and navigation destination only — order table/filters are added in Phase 2.
 */
export default function UserOrdersPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-heading font-semibold text-primary">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your pre-orders will be listed here.
        </p>
      </div>

      <div className="rounded-lg border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">
          The orders page route is set up. You can view your current orders on
          the dashboard overview for now.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/dashboard/user"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Back to Dashboard Overview
          </Link>
          <Link
            href="/batches"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            Browse Harvest Batches
          </Link>
        </div>
      </div>
    </div>
  );
}
