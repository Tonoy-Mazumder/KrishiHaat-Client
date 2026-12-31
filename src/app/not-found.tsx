import Link from "next/link";
import { Sun } from "lucide-react";
import { Navbar } from "@/components/ui/navbar";
import Footer from "@/components/ui/footer";

export default function NotFoundPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-background text-foreground font-sans">
        <div className="relative max-w-7xl mx-auto px-6 py-24">
          <div className="relative grid min-h-[400px] items-center justify-center text-center">

            {/* Decorative sun icon */}
            <div className="absolute -inset-0 overflow-hidden opacity-5">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/10 rounded-full blur-xl animate-spin" />
            </div>

            <div className="relative z-10 max-w-md">
              <div className="bg-card p-8 md:p-10 rounded-xl border border-border shadow-sm">
                <div className="w-14 h-14 rounded-lg bg-primary flex items-center justify-center mx-auto mb-6">
                  <Sun className="w-7 h-7 text-primary-foreground" />
                </div>

                <h2 className="font-heading text-3xl md:text-4xl font-semibold text-primary mb-2">
                  404 — Page Not Found
                </h2>

                <p className="text-muted-foreground text-lg mb-8">
                  The page you&apos;re looking for doesn&apos;t exist or may have been moved.
                </p>

                <div className="flex flex-col gap-3">
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center h-10 px-6 font-medium rounded-md text-primary-foreground bg-secondary hover:bg-secondary/90 transition-colors"
                  >
                    Go to Homepage
                  </Link>
                  <Link
                    href="/batches"
                    className="inline-flex items-center justify-center h-10 px-6 font-medium rounded-md border border-border bg-card text-foreground hover:bg-muted transition-colors"
                  >
                    Browse Harvest Batches
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
