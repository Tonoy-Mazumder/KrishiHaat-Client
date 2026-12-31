"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/form-controls";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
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
  const [districts, setDistricts] = useState<string[]>([]);
  const [districtsLoading, setDistrictsLoading] = useState(true);
  const [districtsError, setDistrictsError] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchBatch = async () => {
      try {
        setIsLoading(true);
        setHasError(false);
        setNotFound(false);

        // Fetch batch details
        const batchResponse = await apiRequest<{ success: boolean; data: { batch: Batch } }>(
          `/api/batches/${id}`
        );

        const data = batchResponse?.data?.batch;
        if (data) {
          setBatch(data as Batch);
        } else {
          setNotFound(true);
        }

        // Fetch districts from reference data
        try {
          const districtsRes = await apiRequest<{ data: string[] }>("/api/v1/reference-data/districts");
          if (districtsRes.data) {
            setDistricts(districtsRes.data);
          }
        } catch (err: any) {
          // Ignore errors fetching districts; the form still works
          setDistrictsError(err?.message || "Failed to load districts");
        }
        setDistrictsLoading(false);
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

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background p-6 md:p-8">
        <div className="max-w-5xl mx-auto animate-pulse space-y-4">
          <div className="h-6 w-32 bg-surface-container-low rounded" />
          <div className="aspect-[16/9] bg-surface-container-low rounded-lg" />
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="min-h-screen bg-background p-6 md:p-8">
        <div className="max-w-5xl mx-auto text-center py-16">
          <AlertCircle className="w-12 h-12 text-error mx-auto mb-4" />
          <h1 className="text-2xl font-heading font-semibold text-primary mb-2">
            Batch not found
          </h1>
          <p className="text-on-surface-variant mb-6">
            The batch may have been removed.
          </p>
          <Link href="/batches" className="text-secondary font-semibold hover:underline">
            Back to batches
          </Link>
        </div>
      </main>
    );
  }

  if (hasError || !batch) {
    return (
      <main className="min-h-screen bg-background p-6 md:p-8">
        <div className="max-w-5xl mx-auto text-center py-16">
          <AlertCircle className="w-12 h-12 text-error mx-auto mb-4" />
          <p className="text-error mb-4">{errorMessage}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-5xl mx-auto">
        <Link
          href="/batches"
          className="inline-flex items-center text-secondary font-medium hover:underline mb-6"
        >
          <ArrowLeft className="mr-2 w-4 h-4" /> Back to batches
        </Link>

        <Card className="overflow-hidden">
          <div className="relative aspect-[16/9] overflow-hidden">
            <img
              src={getCropImage(batch.cropName)}
              alt={batch.title}
              className="w-full h-full object-cover"
            />
            {isSoldOut && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <span className="bg-white text-primary font-bold px-6 py-2 rounded-full">
                  Sold Out
                </span>
              </div>
            )}
          </div>

          <CardHeader>
            <CardTitle className="text-3xl">{batch.title}</CardTitle>
            <p className="text-on-surface-variant leading-relaxed">
              {batch.description}
            </p>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-surface-container-low rounded-lg p-4">
                <p className="text-xs text-on-surface-variant">Price / kg</p>
                <p className="text-xl font-semibold text-primary tabular-nums">
                  ৳{batch.pricePerKg}
                </p>
              </div>
              <div className="bg-surface-container-low rounded-lg p-4">
                <p className="text-xs text-on-surface-variant">Available</p>
                <p className="text-xl font-semibold text-primary tabular-nums">
                  {batch.availableKg} kg
                </p>
              </div>
              <div className="bg-surface-container-low rounded-lg p-4">
                <p className="text-xs text-on-surface-variant">Total</p>
                <p className="text-xl font-semibold text-primary tabular-nums">
                  {batch.totalKg} kg
                </p>
              </div>
              <div className="bg-surface-container-low rounded-lg p-4">
                <p className="text-xs text-on-surface-variant">Min order</p>
                <p className="text-xl font-semibold text-primary tabular-nums">
                  {batch.minOrderKg} kg
                </p>
              </div>
            </div>

            <OrderForm
              batch={batch}
              user={user}
              authLoading={authLoading}
              isOrderable={isOrderable}
              districts={districts}
              districtsLoading={districtsLoading}
              districtsError={districtsError}
            />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

function OrderForm({
  batch,
  user,
  authLoading,
  isOrderable,
  districts,
  districtsLoading,
  districtsError,
}: any) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(batch.minOrderKg);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [district, setDistrict] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push(`/login?returnUrl=${encodeURIComponent(`/batches/${batch._id}`)}`);
      return;
    }
    setIsSubmitting(true);
    try {
      const orderRes = await apiRequest<{ data: { order: { _id: string } } }>(
        "/api/orders",
        {
          method: "POST",
          body: {
            batchId: batch._id,
            quantityKg: quantity,
            buyerPhone: phone,
            deliveryAddress: address,
            deliveryDistrict: district,
          },
        }
      );
      const orderId = orderRes?.data?.order?._id;
      const payRes = await apiRequest<{ data: { checkoutUrl: string } }>(
        "/api/payment/init",
        {
          method: "POST",
          body: { orderId },
        }
      );
      if (payRes?.data?.checkoutUrl) {
        window.location.href = payRes.data.checkoutUrl;
      }
    } catch (err: any) {
      setError(err?.message || "Failed to place order");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOrderable) return <div className="pt-4 border-t border-outline-variant/60 p-4 bg-surface-container-low rounded-lg">Batch not orderable.</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4 border-t border-outline-variant/60">
      <h3 className="font-heading text-lg font-semibold">Place Pre-order</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-on-surface-variant block mb-1">
            Quantity (kg)
          </label>
          <TextInput
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="text-xs text-on-surface-variant block mb-1">Phone</label>
          <TextInput
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="text-xs text-on-surface-variant block mb-1">Address</label>
          <TextInput
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="text-xs text-on-surface-variant block mb-1">District</label>
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
            required
          >
            <option value="">Select a district</option>
            {districts.map((d: string) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
            {districtsLoading && (
              <option value="" disabled>
                Loading districts...
              </option>
            )}
            {districtsError && (
              <option value="" disabled>
                Failed to load districts
              </option>
            )}
          </select>
        </div>
      </div>
      {error && <p className="text-sm text-error">{error}</p>}
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 animate-spin" /> Processing...
          </>
        ) : (
          "Place Pre-order & Pay"
        )}
      </Button>
    </form>
  );
}
