"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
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
  const { user, isLoading } = (() => {
    return {
      user: typeof window !== "undefined" ? JSON.parse(localStorage.getItem("kh_user") || "null") : null,
      isLoading: false,
    };
  })();

  const [batches, setBatches] = useState<Array<{
    id: string;
    cropName: string;
    title: string;
    image: string;
    pricePerKg: number;
    district: string;
    harvestDate: Date;
    availableKg: number;
    totalKg: number;
  }>>([]);

  // Fetch 6 open batches from backend
  useEffect(() => {
    ;(async () => {
      try {
        const response = await apiRequest<{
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
        }>("/api/batches?page=1&limit=6&sort=harvestDate-asc");

        if (response && response.batches) {
          setBatches(response.batches.map((b) => ({
            id: b._id,
            cropName: b.cropName,
            title: b.title,
            image: b.image || "/placeholder-crop.svg",
            pricePerKg: b.pricePerKg,
            district: b.district,
            harvestDate: new Date(b.harvestDate),
            availableKg: b.availableKg,
            totalKg: b.totalKg,
          })));
        }
      } catch (error) {
        console.error("Failed to fetch batches:", error);
      }
    })();
  }, []);

  const isLoggedIn = !!user;

  // Map crop name to local image based on backend response
  const getCropImage = (cropName: string): string => {
    const name = cropName.toLowerCase();
    if (name.includes("mango")) return "/images/mangoes.webp";
    if (name.includes("jackfruit")) return "/images/jackfruit.webp";
    if (name.includes("rice")) return "/images/rice-harvest.webp";
    return "/images/fresh-vegetables.webp";
  };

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
    <main className="min-h-screen bg-[#f7f5f0] dark:bg-zinc-950">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#e8f3ec] via-[#f7f5f0] to-[#f0ebe0]" />
        <div className="relative max-w-7xl mx-auto px-6 py-14 md:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-5"
            >
              <span className="inline-block text-sm font-semibold text-[#2d6a4f] uppercase tracking-wider">
                Farm-to-Home Marketplace
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#1b4332] leading-tight tracking-tight">
                Fresh Harvest, Direct from the Farm to Your Home
              </h1>
              <p className="text-lg text-[#40916c] max-w-xl leading-relaxed">
                Pre-order seasonal produce from verified farmer groups across Bangladesh.
                Know your farmer, pay fair prices, and receive fresh harvest straight from the source.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href="/batches"
                  className="inline-flex items-center justify-center rounded-full bg-[#2d6a4f] px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-[#2d6a4f]/30 transition-all hover:bg-[#1b4332] hover:shadow-xl"
                >
                  Explore Harvest <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
                <Link
                  href="#how-it-works"
                  className="inline-flex items-center justify-center rounded-full border-2 border-[#2d6a4f] px-8 py-3.5 text-base font-semibold text-[#2d6a4f] transition-all hover:bg-[#2d6a4f] hover:text-white"
                >
                  How It Works
                </Link>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="relative"
            >
              <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl shadow-[#2d6a4f]/20 border-4 border-white">
                <img
                  src="/images/hero-farmers.webp"
                  alt="Bangladeshi farmers harvesting fresh produce"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-4 hidden md:block">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#e8f3ec] flex items-center justify-center">
                    <Shield className="w-5 h-5 text-[#2d6a4f]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1b4332]">Verified Farmers</p>
                    <p className="text-xs text-[#40916c]">Admin-approved operators</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust Highlights */}
      <section className="max-w-7xl mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {trustItems.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-5 md:p-6 text-center shadow-sm border border-[#e8f3ec] hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#e8f3ec] flex items-center justify-center mx-auto mb-3">
                <item.icon className="w-6 h-6 text-[#2d6a4f]" />
              </div>
              <h3 className="font-semibold text-[#1b4332] mb-1">{item.title}</h3>
              <p className="text-sm text-[#40916c]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Harvest Batches */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-[#1b4332]">Latest Harvest Batches</h2>
            <p className="text-[#40916c] mt-2">Fresh pre-orders open now</p>
          </div>
          <Link
            href="/batches"
            className="hidden sm:inline-flex items-center text-[#2d6a4f] font-semibold hover:underline"
          >
            View All Batches <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>

        {batches.length === 0 ? (
          <div className="text-center py-16 text-[#40916c]">
            <p>Loading harvest batches...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {batches.map((batch, idx) => (
              <motion.div
                key={batch.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
              >
                <Link
                  href={`/batches/${batch.id}`}
                  className="group block bg-white rounded-2xl overflow-hidden shadow-sm border border-[#e8f3ec] hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={getCropImage(batch.cropName)}
                      alt={batch.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    {batch.availableKg === 0 && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <span className="bg-white text-[#1b4332] font-bold px-4 py-2 rounded-full text-sm">
                          Sold Out
                        </span>
                      </div>
                    )}
                    <span className="absolute top-3 left-3 bg-[#2d6a4f] text-white text-xs font-semibold px-3 py-1 rounded-full">
                      {batch.cropName}
                    </span>
                  </div>
                  <div className="p-5 space-y-3">
                    <h3 className="font-semibold text-[#1b4332] line-clamp-2 leading-snug">
                      {batch.title}
                    </h3>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#40916c] flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {batch.district}
                      </span>
                      <span className="font-bold text-[#2d6a4f]">
                        ৳{batch.pricePerKg}/kg
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#40916c]">
                      <span>
                        <Calendar className="w-3 h-3 mr-1" />
                        {batch.harvestDate.toLocaleDateString()}
                      </span>
                      <span>
                        {batch.availableKg === 0 ? "0 kg left" : `${batch.availableKg} kg left`}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="mt-auto p-2 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900"
                    >
                      <Link
                        href={`/batches/${batch.id}`}
                        className="flex items-center justify-center w-full h-full"
                      >
                        View Details
                      </Link>
                    </Button>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        <div className="mt-8 text-center sm:hidden">
          <Link
            href="/batches"
            className="inline-flex items-center text-[#2d6a4f] font-semibold hover:underline"
          >
            View All Batches <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-[#e8f3ec] py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#1b4332]">How It Works</h2>
            <p className="text-[#40916c] mt-2">Three simple steps to fresh harvest</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Explore Harvest", desc: "Browse open batches from verified farmer groups across Bangladesh." },
              { step: "02", title: "Pre-order", desc: "Choose your quantity and complete secure payment via Stripe." },
              { step: "03", title: "Receive Fresh Harvest", desc: "Get produce delivered fresh after harvest, straight from the source." },
            ].map((item, idx) => (
              <div key={idx} className="text-center">
                <div className="text-6xl font-bold text-[#2d6a4f]/20 mb-4">{item.step}</div>
                <h3 className="text-xl font-bold text-[#1b4332] mb-2">{item.title}</h3>
                <p className="text-[#40916c] text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Promotional Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1b4332] to-[#2d6a4f] p-8 md:p-12 lg:p-16 text-white">
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Support Local Farmers, Enjoy Fresher Food
            </h2>
            <p className="text-white/90 text-lg mb-8 leading-relaxed">
              Every pre-order directly supports verified farmer groups in Bangladesh.
              Eliminate middlemen, get fair prices, and taste the difference of truly fresh produce.
            </p>
            <Link
              href="/batches"
              className="inline-flex items-center rounded-full bg-white text-[#1b4332] px-8 py-3.5 text-base font-semibold shadow-lg transition-all hover:bg-[#e8f3ec] hover:shadow-xl"
            >
              Start Exploring Harvest <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 translate-x-1/4" />
        </div>
      </section>
    </main>
  );
}
