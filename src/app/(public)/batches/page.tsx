"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { HarvestCard } from "@/components/ui/card";
import { SearchControl, Select, FormLabel } from "@/components/ui/form-controls";
import { useDebounce } from "@/lib/hooks";
import { MapPin, Calendar } from "lucide-react";

function getCropImage(cropName: string): string {
  const name = cropName.toLowerCase();
  if (name.includes("mango")) return "/images/mangoes.webp";
  if (name.includes("jackfruit")) return "/images/jackfruit.webp";
  if (name.includes("rice")) return "/images/rice-harvest.webp";
  return "/images/fresh-vegetables.webp";
}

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

function SkeletonCard() {
  return (
    <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest animate-pulse">
      <div className="aspect-[4/3] bg-surface-container-low" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-surface-container-low rounded w-1/2" />
        <div className="h-3 bg-surface-container-low rounded w-3/4" />
      </div>
    </div>
  );
}

function getParam(name: string): string {
  if (typeof window === "undefined") return "";
  const params = new URLSearchParams(window.location.search);
  return params.get(name) || "";
}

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

  const [search, setSearch] = useState(getParam("search"));
  const [category, setCategory] = useState(getParam("category"));
  const [district, setDistrict] = useState(getParam("district"));
  const [sort, setSort] = useState(getParam("sort") || "harvestDate-asc");
  const [page, setPage] = useState(Number(getParam("page")) || 1);

  const debouncedSearch = useDebounce(search, 300);

  const [batches, setBatches] = useState<Batch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const newUrl = buildUrl(debouncedSearch, category, district, sort, page);
    router.replace(newUrl, { scroll: false });
  }, [debouncedSearch, category, district, sort, page, router]);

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

  const handleFilterChange = (setter: (v: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setDistrict("");
    setSort("harvestDate-asc");
    setPage(1);
  };

  const categories = [...new Set(batches.map((b) => b.category))].sort();
  const districts = [...new Set(batches.map((b) => b.district))].sort();

  const handleRetry = () => {
    setHasError(false);
    setPage((p) => p);
  };

  return (
    <main className="min-h-screen bg-background text-on-surface font-sans p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-6 shadow-sm mb-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <FormLabel>Search</FormLabel>
              <SearchControl
                value={search}
                onChange={(e) => handleFilterChange(setSearch)(e.target.value)}
                placeholder="Search by crop name or title..."
              />
            </div>
            <div>
              <FormLabel>Category</FormLabel>
              <Select
                value={category}
                onChange={(e) => handleFilterChange(setCategory)(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </Select>
            </div>
            <div>
              <FormLabel>District</FormLabel>
              <Select
                value={district}
                onChange={(e) => handleFilterChange(setDistrict)(e.target.value)}
              >
                <option value="">All Districts</option>
                {districts.map((dist) => (
                  <option key={dist} value={dist}>{dist}</option>
                ))}
              </Select>
            </div>
            <div>
              <FormLabel>Sort By</FormLabel>
              <Select
                value={sort}
                onChange={(e) => handleFilterChange(setSort)(e.target.value)}
              >
                <option value="harvestDate-asc">Harvest Soonest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </Select>
            </div>
          </div>

          {(search || category || district) && (
            <div className="mt-4">
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            </div>
          )}
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {hasError && !isLoading && (
          <div className="text-center py-16">
            <p className="text-error mb-4">{errorMessage}</p>
            <Button onClick={handleRetry}>Retry</Button>
          </div>
        )}

        {!isLoading && !hasError && batches.length === 0 && (
          <div className="text-center py-16">
            <p className="text-on-surface-variant text-lg mb-2">No batches match your filters.</p>
            <p className="text-xs text-on-surface-variant">Try adjusting your search or filters.</p>
          </div>
        )}

        {!isLoading && !hasError && batches.length > 0 && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch) => (
              <HarvestCard
                key={batch._id}
                title={batch.title}
                cropName={batch.cropName}
                image={getCropImage(batch.cropName)}
                pricePerKg={batch.pricePerKg}
                district={batch.district}
                harvestDate={batch.harvestDate.split("T")[0]}
                availableKg={batch.availableKg}
                onView={() => {
                  window.location.href = `/batches/${batch._id}`;
                }}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav className="mt-8">
            <div className="flex justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </Button>

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((pageNum) => (
                <Button
                  key={pageNum}
                  variant={pageNum === page ? "default" : "outline"}
                  size="sm"
                  disabled={pageNum === page}
                  onClick={() => setPage(pageNum)}
                >
                  {pageNum}
                </Button>
              ))}

              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>

            <p className="text-center text-xs text-on-surface-variant mt-3">
              Page {page} of {totalPages} ({total} total batches)
            </p>
          </nav>
        )}
      </div>
    </main>
  );
}