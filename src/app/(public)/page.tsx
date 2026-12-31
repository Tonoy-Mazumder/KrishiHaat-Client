"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { HarvestCard } from "@/components/ui/card";
import {
  Shield,
  Package,
  CreditCard,
  ArrowRight,
  MapPin,
  Calendar,
  Droplet,
} from "lucide-react";

export default function Home() {
  const user =
    typeof window !== "undefined" ? JSON.parse(localStorage.getItem("kh_user") || "null") : null;

  const [batches, setBatches] = useState<Array<{
    id: string;
    cropName: string;
    title: string;
    image: string;
    pricePerKg: number;
    district: string;
    harvestDate: string;
    availableKg: number;
    totalKg: number;
  }>>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    ;(async () => {
      try {
        setIsLoading(true);
        setHasError(false);
        const response = await apiRequest<{
          success: boolean;
          data: {
            batches: Array<{
              _id: string;
              cropName: string;
              title: string;
              image: string;
              pricePerKg: number;
              district: string;
              harvestDate: string;
              availableKg: number;
              totalKg: number;
            }>;
            total: number;
            page: number;
            totalPages: number;
          };
        }>("/api/batches?page=1&limit=6&sort=harvestDate-asc");

        if (cancelled) return;
        const data = response?.data;
        if (data && Array.isArray(data.batches)) {
          setBatches(data.batches.slice(0, 4).map((b) => ({
            id: b._id,
            cropName: b.cropName,
            title: b.title,
            image: b.image || "/images/fresh-vegetables.webp",
            pricePerKg: b.pricePerKg,
            district: b.district,
            harvestDate: b.harvestDate,
            availableKg: b.availableKg,
            totalKg: b.totalKg,
          })));
        } else {
          setBatches([]);
        }
      } catch (error) {
        console.error("Failed to fetch batches:", error);
        if (!cancelled) setHasError(true);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const getCropImage = (cropName: string): string => {
    const name = cropName.toLowerCase();
    if (name.includes("mango")) return "/images/mangoes.webp";
    if (name.includes("jackfruit")) return "/images/jackfruit.webp";
    if (name.includes("rice")) return "/images/rice-harvest.webp";
    return "/images/fresh-vegetables.webp";
  };

  function HarvestCardSkeleton() {
    return (
      <div className="flex flex-col overflow-hidden rounded-lg border border-outline-variant/60 bg-surface-container-lowest shadow-sm">
        <div className="aspect-[4/3] w-full bg-surface-container-low animate-pulse" />
        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="h-4 w-2/3 rounded bg-surface-container-low animate-pulse" />
          <div className="h-3 w-1/2 rounded bg-surface-container-low animate-pulse" />
          <div className="h-3 w-full rounded bg-surface-container-low animate-pulse" />
          <div className="h-9 w-full rounded bg-surface-container-low animate-pulse" />
        </div>
      </div>
    );
  }

  const trustItems = [
    {
      title: "Verified Farmers",
      desc: "Admin-approved operators",
      icon: Shield,
    },
    {
      title: "Fresh Harvest",
      desc: "Picked at peak ripeness",
      icon: Droplet,
    },
    {
      title: "Direct Pre-order",
      desc: "No middlemen, fair prices",
      icon: Package,
    },
    {
      title: "Secure Payment",
      desc: "Stripe-powered checkout",
      icon: CreditCard,
    },
  ];

  return (
    <main className="min-h-screen bg-background text-on-surface font-sans">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-6 py-14 md:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-5">
              <span className="inline-block text-xs font-medium text-secondary uppercase tracking-[0.2px]">
                Farm-to-Home Marketplace
              </span>
              <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-primary leading-tight tracking-tight kh-hero-heading-enter">
                Fresh Harvest, Direct from the Farm to Your Home
              </h1>
              <p className="text-lg text-on-surface-variant max-w-xl leading-relaxed kh-hero-description-enter">
                Pre-order seasonal produce from verified farmer groups across Bangladesh.
                Know your farmer, pay fair prices, and receive fresh harvest straight from the source.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href="/batches"
                  className="inline-flex items-center justify-center h-10 px-6 font-medium rounded-md text-primary-foreground bg-secondary hover:bg-secondary/90 kh-hero-cta-enter"
                >
                  Explore Harvest <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
                <Link
                  href="#how-it-works"
                  className="inline-flex items-center justify-center h-10 px-6 font-medium rounded-md border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low transition-colors"
                >
                  How It Works
                </Link>
              </div>
            </div>
            <div className="relative lg:block">
              <div className="aspect-[4/3] rounded-lg overflow-hidden border border-outline-variant/60 shadow-sm">
                <img
                  src="/images/hero-farmers.webp"
                  alt="Bangladeshi farmers harvesting fresh produce"
                  className="w-full h-full object-cover kh-hero-image-enter"
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Highlights */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {trustItems.map((item) => (
            <div key={item.title} className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-6 text-center shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center mx-auto mb-3">
                <item.icon className="w-5 h-5 text-primary-foreground" />
              </div>
              <h3 className="font-heading font-semibold text-primary mb-1">{item.title}</h3>
              <p className="text-sm text-on-surface-variant">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Harvest Batches */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-primary">Latest Harvest Batches</h2>
            <p className="mt-1 text-on-surface-variant">Fresh pre-orders open now</p>
          </div>
          <Link
            href="/batches"
            className="inline-flex items-center text-sm font-medium text-secondary hover:text-primary-container hover:underline"
          >
            View All Batches <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(4)].map((_, i) => (
              <HarvestCardSkeleton key={i} />
            ))}
          </div>
        ) : hasError ? (
          <div className="text-center py-16 text-on-surface-variant">
            <p className="text-sm mb-3">Unable to load harvest batches.</p>
            <Link href="/batches" className="text-secondary hover:underline">
              Browse all batches
            </Link>
          </div>
        ) : batches.length === 0 ? (
          <div className="text-center py-16 text-on-surface-variant">
            <p className="text-sm mb-3">No harvest batches available right now.</p>
            <Link href="/batches" className="text-secondary hover:underline">
              Browse all batches
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {batches.map((batch) => (
              <HarvestCard
                key={batch.id}
                title={batch.title}
                cropName={batch.cropName}
                image={getCropImage(batch.cropName)}
                pricePerKg={batch.pricePerKg}
                district={batch.district}
                harvestDate={batch.harvestDate.split("T")[0]}
                availableKg={batch.availableKg}
                onView={() => {
                  window.location.href = `/batches/${batch.id}`;
                }}
              />
            ))}
          </div>
        )}

        <div className="mt-8 text-center sm:hidden">
          <Link
            href="/batches"
            className="inline-flex items-center text-sm font-medium text-secondary hover:text-primary-container hover:underline"
          >
            View All Batches <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-surface-container-low py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="font-heading text-2xl font-semibold text-primary">How It Works</h2>
            <p className="mt-1 text-on-surface-variant">Three simple steps to fresh harvest</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Explore Harvest", desc: "Browse open batches from verified farmer groups across Bangladesh." },
              { step: "02", title: "Pre-order", desc: "Choose your quantity and complete secure payment via Stripe." },
              { step: "03", title: "Receive Fresh Harvest", desc: "Get produce delivered fresh after harvest, straight from the source." },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="text-6xl font-semibold text-secondary/20 mb-4">{item.step}</div>
                <h3 className="font-heading text-xl font-semibold text-primary mb-2">{item.title}</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Promotional Section */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="relative overflow-hidden rounded-xl bg-primary p-8 md:p-12 lg:p-16 text-primary-foreground">
          <div className="relative z-10 max-w-2xl">
            <h2 className="font-heading text-2xl md:text-3xl font-semibold mb-4">
              Support Local Farmers, Enjoy Fresher Food
            </h2>
            <p className="text-primary-foreground/90 text-lg mb-8 leading-relaxed">
              Every pre-order directly supports verified farmer groups in Bangladesh.
              Eliminate middlemen, get fair prices, and taste the difference of truly fresh produce.
            </p>
            <Link
              href="/batches"
              className="inline-flex items-center h-10 rounded-lg bg-surface-container-lowest px-6 text-primary font-medium hover:bg-surface-container-low transition-colors"
            >
              Start Exploring Harvest <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}