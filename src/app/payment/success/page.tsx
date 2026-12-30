"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Loader2, AlertCircle, CheckCircle2, Clock } from "lucide-react";

export default function PaymentSuccessPage() {
  const { user } = useAuth();
  const [isVerifying, setIsVerifying] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      setSessionId(params.get("session_id"));
    }
  }, []);

  // Read backend env: payment is finalized by Stripe webhook, which may still be
  // processing when the buyer returns here. Poll briefly via a status endpoint if
  // one existed; since none is exposed, explain that confirmation is processing.

  useEffect(() => {
    // If we had a session_id we could not call a non-existent status endpoint.
    // Keep this lightweight: mark as processing until the buyer navigates away.
    setIsProcessing(true);
  }, []);

  return (
    <main className="min-h-screen bg-[#f7f5f0] dark:bg-zinc-950 p-4 md:p-6">
      <div className="max-w-xl mx-auto text-center py-16">
        <CheckCircle2 className="w-16 h-16 text-[#2d6a4f] mx-auto mb-6" />

        <h1 className="text-2xl font-bold text-[#1b4332] mb-2">
          Payment page reached
        </h1>

        <p className="text-[#40916c] mb-4">
          You have been redirected back from Stripe Checkout.
        </p>

        {sessionId && (
          <p className="text-sm text-zinc-500 mb-6">
            Stripe session ID: {sessionId}
          </p>
        )}

        {isProcessing ? (
          <div className="flex items-center justify-center gap-2 mb-6 text-sm text-[#40916c]">
            <Clock className="w-4 h-4 animate-spin" />
            Payment confirmation is still processing. Please wait a moment and
            check your order status in your dashboard.
          </div>
        ) : null}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm mb-6">
            {error}
          </div>
        )}

        <p className="text-sm text-[#40916c] mb-6">
          This page is a navigation convenience only — it is never proof of
          payment. Your order is confirmed only after the backend Stripe webhook
          validates the payment and updates inventory.
        </p>

        <div className="space-y-2">
          {user && (
            <Link
              href="/dashboard/buyer"
              className="inline-flex items-center justify-center rounded-lg bg-[#2d6a4f] px-6 py-3 text-white font-semibold hover:bg-[#1b4332]"
            >
              Go to your orders
            </Link>
          )}
          <Link
            href="/batches"
            className="inline-flex items-center text-[#2d6a4f] font-semibold hover:underline"
          >
            Browse more batches
          </Link>
        </div>
      </div>
    </main>
  );
}
