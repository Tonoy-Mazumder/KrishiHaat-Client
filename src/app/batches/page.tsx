"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/lib/hooks";
import { MapPin, Calendar } from "lucide-react";

/** Helper: map crop name to local image */
function getCropImage(cropName: string): string {
  const name = cropName.toLowerCase();
  if (name.includes("mango")) return "/images/mangoes.webp";
  if (name.includes("jackfruit")) return "/images/jackfruit.webp";
  if (name.includes("rice")) return "/images/rice-harvest.webp";
  return "/images/fresh-vegetables.webp";
}

/** Batch card data type */
interface Batch {
  _id: string;
  cropName: string;
  title: string;
  image: string;
  pricePerKg: number;
  district: string;
  harvestDate: string;
  availableKg: number;
  totalKg: number;
  category: string;
}

/** Loading skeleton card */
function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-[#e8f3ec] animate-pulse">
      <div className="aspect-[4/3] bg-zinc-200" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-zinc-200 rounded w-3/4" />
        <div className="h-3 bg-zinc-200 rounded w-1/2" />
        <div className="h-3 bg-zinc-200 rounded w-2/3" />
      </div>
    </div>
  );
}

/** Read a URL query parameter */
function getParam(name: string): string {
  if (typeof window === "undefined") return "";
  const params = new URLSearchParams(window.location.search);
  return params.get(name) || "";
}

/** Build a URL string from filter values */
function buildUrl(search: string, category: string, district: string, sort: string, page: number): string {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category) params.set("category", category);
  if (district) params.set("district", district);
  if (sort) params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/batches?${qs}` : "/batches";
}

export default function BatchesPage() {
  const router = useRouter();

  // Read initial filters from URL
  const [search, setSearch] = useState(getParam("search"));
  const [category, setCategory] = useState(getParam("category"));
  const [district, setDistrict] = useState(getParam("district"));
  const [sort, setSort] = useState(getParam("sort") || "harvestDate-asc");
  const [page, setPage] = useState(Number(getParam("page")) || 1);

  // Debounce search input to avoid excessive API calls
  const debouncedSearch = useDebounce(search, 300);

  // Data state
  const [batches, setBatches] = useState<Batch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  // Sync URL params when filters change (client-side navigation + history)
  useEffect(() => {
    const newUrl = buildUrl(debouncedSearch, category, district, sort, page);
    router.replace(newUrl, { scroll: false });
  }, [debouncedSearch, category, district, sort, page, router]);

  // Fetch batches from backend whenever query params change
  useEffect(() => {
    const fetchBatches = async () => {
      try {
        setIsLoading(true);
        setHasError(false);

        const params = new URLSearchParams({
          page: String(page),
          limit: "9",
          sort,
        });
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (category) params.set("category", category);
        if (district) params.set("district", district);

        const response = await apiRequest<{
          success: boolean;
          data: {
            batches: Batch[];
            total: number;
            page: number;
            totalPages: number;
          };
        }>(`/api/batches?${params.toString()}`);

        const data = response?.data;
        if (data && Array.isArray(data.batches)) {
          setBatches(data.batches);
          setTotal(data.total || 0);
          setTotalPages(data.totalPages || 1);
        } else {
          setBatches([]);
          setTotal(0);
          setTotalPages(1);
        }
      } catch (err: any) {
        setHasError(true);
        setErrorMessage(err?.message || "Failed to load batches");
        setBatches([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBatches();
  }, [debouncedSearch, category, district, sort, page]);

  // Reset to page 1 when filters change
  const handleFilterChange = (setter: (v: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  // Clear all filters
  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setDistrict("");
    setSort("harvestDate-asc");
    setPage(1);
  };

  // Build filter options from current data
  const categories = [...new Set(batches.map((b) => b.category))].sort();
  const districts = [...new Set(batches.map((b) => b.district))].sort();

  // Retry handler
  const handleRetry = () => {
    setHasError(false);
    setPage((p) => p);
  };

  return (
    <main className="min-h-screen bg-[#f7f5f0] dark:bg-zinc-950 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Filters and Toolbar */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#e8f3ec] p-4 md:p-6 mb-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {/* Search */}
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-[#1b4332] mb-1">
                Search
              </label>
              <input
                type="text"
                value={search}
                onChange={(e) => handleFilterChange(setSearch)(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d6a4f]"
                placeholder="Search by crop name or title..."
              />
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-[#1b4332] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => handleFilterChange(setCategory)(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d6a4f]"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* District Filter */}
            <div>
              <label className="block text-sm font-medium text-[#1b4332] mb-1">
                District
              </label>
              <select
                value={district}
                onChange={(e) => handleFilterChange(setDistrict)(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d6a4f]"
              >
                <option value="">All Districts</option>
                {districts.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Selector */}
            <div>
              <label className="block text-sm font-medium text-[#1b4332] mb-1">
                Sort By
              </label>
              <select
                value={sort}
                onChange={(e) => handleFilterChange(setSort)(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d6a4f]"
              >
                <option value="harvestDate-asc">Harvest Soonest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Clear Filters */}
          {(search || category || district) && (
            <div className="mt-4">
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            </div>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Error State */}
        {hasError && !isLoading && (
          <div className="text-center py-16">
            <p className="text-red-600 mb-4">{errorMessage}</p>
            <Button onClick={handleRetry}>Retry</Button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !hasError && batches.length === 0 && (
          <div className="text-center py-16">
            <p className="text-[#40916c] text-lg mb-2">No batches match your filters.</p>
            <p className="text-zinc-500 text-sm">
              Try adjusting your search or filters.
            </p>
          </div>
        )}

        {/* Batches Grid */}
        {!isLoading && !hasError && batches.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch) => (
              <div
                key={batch._id}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-[#e8f3ec] hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={getCropImage(batch.cropName)}
                    alt={batch.title}
                    className="w-full h-full object-cover"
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
                      {batch.harvestDate.split("T")[0]}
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
                      href={`/batches/${batch._id}`}
                      className="flex items-center justify-center w-full h-full"
                    >
                      View Details
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav className="mt-8">
            <div className="flex justify-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </Button>

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((pageNum) => (
                <Button
                  key={pageNum}
                  variant={pageNum === page ? "default" : "ghost"}
                  size="sm"
                  disabled={pageNum === page}
                  onClick={() => setPage(pageNum)}
                >
                  {pageNum}
                </Button>
              ))}

              <Button
                variant="ghost"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>

            <p className="text-center text-sm text-[#40916c] mt-3">
              Page {page} of {totalPages} ({total} total batches)
            </p>
          </nav>
        )}
      </div>
    </main>
  );
}
