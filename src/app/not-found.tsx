import Link from "next/link";
import { Sun, Shield, ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-background text-on-surface font-sans">
      <div className="relative max-w-7xl mx-auto px-6 py-24">
        <div className="relative grid min-h-[400px] items-center justify-center text-center">

          {/* Decorative sun icon */}
          <div className="absolute -inset-0 overflow-hidden opacity-5">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/10 rounded-full blur-xl animate-spin" />
          </div>

          <div className="relative z-10 max-w-md">
            <div className="bg-white p-8 md:p-10 rounded-xl border border-outline-variant/60 shadow-sm">
              <div className="w-14 h-14 rounded-lg bg-primary flex items-center justify-center mx-auto mb-6">
                <Sun className="w-7 h-7 text-primary-foreground" />
              </div>

              <h2 className="font-heading text-3xl md:text-4xl font-semibold text-primary mb-2">
                404 — Page Not Found
              </h2>

              <p className="text-on-surface-variant text-lg mb-8">
                The page you're looking for doesn't exist or may have been moved.
              </p>

              <div className="space-y-3">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center h-10 px-6 font-medium rounded-md text-primary-foreground bg-secondary hover:bg-secondary/90 transition-colors"
                >
                  Go to Homepage
                </Link>
                <Link
                  href="/batches"
                  className="inline-flex items-center justify-center h-10 px-6 font-medium rounded-md border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low transition-colors"
                >
                  Browse Harvest Batches
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}