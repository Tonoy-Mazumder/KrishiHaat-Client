"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowRight } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <main className="min-h-screen bg-[#f7f5f0] dark:bg-zinc-950 p-4 md:p-6">
      <div className="max-w-xl mx-auto text-center py-16">
        <AlertCircle className="w-16 h-16 text-[#40916c] mx-auto mb-6" />

        <h1 className="text-2xl font-bold text-[#1b4332] mb-2">
          Payment cancelled
        </h1>

        <p className="text-[#40916c] mb-6">
          You cancelled the Stripe Checkout session. Your order was not placed
          and no payment was taken. You can try again by placing a new order.
        </p>

        <div className="space-y-2">
          <Link
            href="/batches"
            className="inline-flex items-center justify-center rounded-lg bg-[#2d6a4f] px-6 py-3 text-white font-semibold hover:bg-[#1b4332]"
          >
            Browse batches <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
