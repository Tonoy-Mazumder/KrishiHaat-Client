"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Calendar,
  Package,
  Shield,
  ArrowLeft,
  AlertCircle,
  Loader2,
} from "lucide-react";

interface Batch {
  _id: string;
  cropName: string;
  category: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: "open" | "dispatched" | "delivered" | "cancelled";
  operatorName: string;
  farmName: string;
}

function getCropImage(cropName: string): string {
  const name = cropName.toLowerCase();
  if (name.includes("mango")) return "/images/mangoes.webp";
  if (name.includes("jackfruit")) return "/images/jackfruit.webp";
  if (name.includes("rice")) return "/images/rice-harvest.webp";
  return "/images/fresh-vegetables.webp";
}

export default function BatchDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const { user, isLoading: authLoading } = useAuth();

  const [batch, setBatch] = useState<Batch | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchBatch = async () => {
      try {
        setIsLoading(true);
        setHasError(false);
        setNotFound(false);

        const response = await apiRequest<{ success: boolean; data: { batch: Batch } }>(
          `/api/batches/${id}`
        );

        const data = response?.data?.batch;
        if (data) {
          setBatch(data as Batch);
        } else {
          setNotFound(true);
        }
      } catch (err: any) {
        if (err?.message?.toLowerCase().includes("not found")) {
          setNotFound(true);
        } else {
          setHasError(true);
          setErrorMessage(err?.message || "Failed to load batch details");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchBatch();
  }, [id]);

  const isSoldOut = !batch || batch.availableKg <= 0;
  const isOrderable =
    !!batch && batch.status === "open" && batch.availableKg > 0;

  // --- Loading ---
  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#f7f5f0] dark:bg-zinc-950 p-4 md:p-6">
        <div className="max-w-5xl mx-auto animate-pulse space-y-4">
          <div className="h-6 w-32 bg-zinc-200 rounded" />
          <div className="aspect-[16/9] bg-zinc-200 rounded-3xl" />
          <div className="h-8 bg-zinc-200 rounded w-2/3" />
          <div className="h-4 bg-zinc-200 rounded w-1/2" />
        </div>
      </main>
    );
  }

  // --- Not Found ---
  if (notFound) {
    return (
      <main className="min-h-screen bg-[#f7f5f0] dark:bg-zinc-950 p-4 md:p-6">
        <div className="max-w-5xl mx-auto text-center py-16">
          <AlertCircle className="w-12 h-12 text-[#40916c] mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-[#1b4332] mb-2">
            Batch not found
          </h1>
          <p className="text-[#40916c] mb-6">
            This batch may have been removed or the link is invalid.
          </p>
          <Link
            href="/batches"
            className="inline-flex items-center text-[#2d6a4f] font-semibold hover:underline"
          >
            <ArrowLeft className="mr-2 w-4 h-4" /> Back to batches
          </Link>
        </div>
      </main>
    );
  }

  // --- Error ---
  if (hasError || !batch) {
    return (
      <main className="min-h-screen bg-[#f7f5f0] dark:bg-zinc-950 p-4 md:p-6">
        <div className="max-w-5xl mx-auto text-center py-16">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{errorMessage}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f5f0] dark:bg-zinc-950 p-4 md:p-6">
      <div className="max-w-5xl mx-auto">
        <Link
          href="/batches"
          className="inline-flex items-center text-[#2d6a4f] font-semibold hover:underline mb-4"
        >
          <ArrowLeft className="mr-2 w-4 h-4" /> Back to batches
        </Link>

        <div className="bg-white rounded-3xl overflow-hidden shadow-lg border border-[#e8f3ec]">
          <div className="relative aspect-[16/9] overflow-hidden">
            <img
              src={getCropImage(batch.cropName)}
              alt={batch.title}
              className="w-full h-full object-cover"
            />
            {isSoldOut && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <span className="bg-white text-[#1b4332] font-bold px-6 py-3 rounded-full text-lg">
                  Sold Out
                </span>
              </div>
            )}
            <span className="absolute top-4 left-4 bg-[#2d6a4f] text-white text-sm font-semibold px-4 py-1.5 rounded-full">
              {batch.cropName}
            </span>
            <span className="absolute top-4 right-4 bg-white/90 text-[#1b4332] text-sm font-semibold px-4 py-1.5 rounded-full">
              {batch.status}
            </span>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-[#1b4332] mb-2">
                {batch.title}
              </h1>
              <p className="text-[#40916c] leading-relaxed">{batch.description}</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#e8f3ec] rounded-2xl p-4">
                <p className="text-xs text-[#40916c] mb-1">Price / kg</p>
                <p className="text-2xl font-bold text-[#2d6a4f]">
                  ৳{batch.pricePerKg}
                </p>
              </div>
              <div className="bg-[#e8f3ec] rounded-2xl p-4">
                <p className="text-xs text-[#40916c] mb-1">Available</p>
                <p className="text-2xl font-bold text-[#1b4332]">
                  {batch.availableKg} kg
                </p>
              </div>
              <div className="bg-[#e8f3ec] rounded-2xl p-4">
                <p className="text-xs text-[#40916c] mb-1">Total</p>
                <p className="text-2xl font-bold text-[#1b4332]">
                  {batch.totalKg} kg
                </p>
              </div>
              <div className="bg-[#e8f3ec] rounded-2xl p-4">
                <p className="text-xs text-[#40916c] mb-1">Min order</p>
                <p className="text-2xl font-bold text-[#1b4332]">
                  {batch.minOrderKg} kg
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2 text-[#40916c]">
                <MapPin className="w-4 h-4" />
                <span>
                  {batch.district}
                  {batch.farmName ? ` · ${batch.farmName}` : ""}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[#40916c]">
                <Calendar className="w-4 h-4" />
                <span>Harvest: {batch.harvestDate.split("T")[0]}</span>
              </div>
              <div className="flex items-center gap-2 text-[#40916c]">
                <Package className="w-4 h-4" />
                <span>Delivery charge: ৳{batch.deliveryCharge}</span>
              </div>
              <div className="flex items-center gap-2 text-[#40916c]">
                <Shield className="w-4 h-4" />
                <span>Operator: {batch.operatorName}</span>
              </div>
            </div>

            {/* Order form */}
            <OrderForm
              batch={batch}
              user={user}
              authLoading={authLoading}
              isOrderable={isOrderable}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

// ---------------------------------------------------------------------------
// Order form sub-component
// ---------------------------------------------------------------------------

function OrderForm({
  batch,
  user,
  authLoading,
  isOrderable,
}: {
  batch: Batch;
  user: { role: string; email: string } | null;
  authLoading: boolean;
  isOrderable: boolean;
}) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(batch.minOrderKg);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [district, setDistrict] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const estimatedTotal = quantity * batch.pricePerKg + batch.deliveryCharge;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!user) {
      router.push(`/login?returnUrl=${encodeURIComponent(`/batches/${batch._id}`)}`);
      return;
    }

    if (user.role !== "user") {
      setError("Only buyers can place orders.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setError("Quantity must be a positive integer.");
      return;
    }
    if (quantity < batch.minOrderKg) {
      setError(`Minimum order is ${batch.minOrderKg} kg.`);
      return;
    }
    if (quantity > batch.availableKg) {
      setError(`Only ${batch.availableKg} kg available.`);
      return;
    }
    if (!phone.trim() || !address.trim() || !district.trim()) {
      setError("Please fill in phone, address and district.");
      return;
    }

    setIsSubmitting(true);
    try {
      const orderRes = await apiRequest<{ success: boolean; data: { order: { _id: string } } }>(
        "/api/orders",
        {
          method: "POST",
          body: {
            batchId: batch._id,
            quantityKg: quantity,
            buyerPhone: phone.trim(),
            deliveryAddress: address.trim(),
            deliveryDistrict: district.trim(),
          },
        }
      );

      const orderId = orderRes?.data?.order?._id;
      if (!orderId) {
        throw new Error("Order created but no order ID returned.");
      }

      // Initialize payment
      const payRes = await apiRequest<{ success: boolean; data: { gateway: string; checkoutUrl: string } }>(
        "/api/payment/init",
        {
          method: "POST",
          body: { orderId },
        }
      );

      const checkoutUrl = payRes?.data?.checkoutUrl;
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      } else {
        setSuccess("Order created. Payment initialization returned no checkout URL.");
      }
    } catch (err: any) {
      setError(err?.message || "Failed to place order.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOrderable) {
    return (
      <div className="bg-zinc-100 dark:bg-zinc-900 rounded-2xl p-6 text-center">
        <p className="text-[#40916c] font-semibold">
          {batch.status !== "open"
            ? `This batch is ${batch.status} and cannot be ordered.`
            : "This batch is sold out."}
        </p>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-6">
        <Loader2 className="w-5 h-5 animate-spin text-[#2d6a4f]" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-xl font-bold text-[#1b4332]">Place Pre-order</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#1b4332] mb-1">
            Quantity (kg)
          </label>
          <input
            type="number"
            min={batch.minOrderKg}
            max={batch.availableKg}
            step={1}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d6a4f]"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#1b4332] mb-1">
            Phone
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+8801XXXXXXXXX"
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d6a4f]"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#1b4332] mb-1">
            Delivery Address
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d6a4f]"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#1b4332] mb-1">
            Delivery District
          </label>
          <input
            type="text"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d6a4f]"
            required
          />
        </div>
      </div>

      <div className="bg-[#e8f3ec] rounded-2xl p-4 flex items-center justify-between">
        <span className="text-sm font-medium text-[#1b4332]">
          Estimated total (server-validated)
        </span>
        <span className="text-xl font-bold text-[#2d6a4f]">
          ৳{estimatedTotal.toFixed(2)}
        </span>
      </div>

      <p className="text-xs text-[#40916c]">
        The final amount and inventory validation are handled by the backend. The
        estimated total above uses the displayed server-provided unit price.
      </p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-3 text-sm">
          {success}
        </div>
      )}

      {!user && (
        <p className="text-sm text-[#40916c]">
          You must be logged in as a buyer to place an order.{" "}
          <Link
            href={`/login?returnUrl=${encodeURIComponent(`/batches/${batch._id}`)}`}
            className="text-[#2d6a4f] font-semibold hover:underline"
          >
            Log in
          </Link>
        </p>
      )}

      <Button
        type="submit"
        disabled={isSubmitting || !user}
        className="w-full bg-[#2d6a4f] text-white hover:bg-[#1b4332]"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...
          </>
        ) : (
          "Place Pre-order & Pay"
        )}
      </Button>
    </form>
  );
}
