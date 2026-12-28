"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
}

interface ProductFiltersBarProps {
  categories: CategoryOption[];
  basePath?: string;
}

export function ProductFiltersBar({
  categories,
  basePath = "/products",
}: ProductFiltersBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const currentCategory = searchParams.get("category") || "";
  const currentSort = searchParams.get("sort") || "newest";
  const currentAvailability = searchParams.get("availability") || "all";

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (!val || val === "all") params.delete(key);
      else params.set(key, val);
    });
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  function handleApplySearch(e: React.FormEvent) {
    e.preventDefault();
    updateParams({
      q: q.trim() || null,
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
  }

  function clearAll() {
    setQ("");
    setMinPrice("");
    setMaxPrice("");
    router.push(basePath);
  }

  const mainCategories = categories.filter((c) => !c.parentId);

  return (
    <div className="luxury-surface p-4 sm:p-5 space-y-4 mb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form
          onSubmit={handleApplySearch}
          className="flex flex-1 min-w-[220px] gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft-gray" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, SKU, or category..."
              className="pl-9"
            />
          </div>
          <Button type="submit" size="sm">
            Search
          </Button>
        </form>

        <div className="flex items-center gap-2">
          <select
            value={currentSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            aria-label="Sort products"
            className="h-9 rounded-md border border-charcoal-border bg-obsidian px-3 text-xs text-warm-white focus:border-gold focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowMobileFilters((v) => !v)}
            className="md:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </Button>
        </div>
      </div>

      <div
        className={`${
          showMobileFilters ? "grid" : "hidden md:grid"
        } grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-2 border-t border-charcoal-border/70`}
      >
        {basePath === "/products" && (
          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-soft-gray">
              Category
            </label>
            <select
              value={currentCategory}
              onChange={(e) =>
                updateParams({ category: e.target.value || null })
              }
              className="h-9 w-full rounded-md border border-charcoal-border bg-obsidian px-3 text-xs text-warm-white focus:border-gold focus:outline-none"
            >
              <option value="">All Categories</option>
              {mainCategories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="mb-1 block text-[11px] uppercase tracking-wider text-soft-gray">
            Availability
          </label>
          <select
            value={currentAvailability}
            onChange={(e) => updateParams({ availability: e.target.value })}
            className="h-9 w-full rounded-md border border-charcoal-border bg-obsidian px-3 text-xs text-warm-white focus:border-gold focus:outline-none"
          >
            <option value="all">All Items</option>
            <option value="in_stock">In Stock Only</option>
          </select>
        </div>

        <div className="flex gap-2">
          <div className="flex-1">
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-soft-gray">
              Min ₹
            </label>
            <Input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className="h-9 text-xs"
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-[11px] uppercase tracking-wider text-soft-gray">
              Max ₹
            </label>
            <Input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Any"
              className="h-9 text-xs"
            />
          </div>
        </div>

        <div className="flex items-end gap-2">
          <Button
            type="button"
            variant="goldOutline"
            size="sm"
            className="flex-1 h-9"
            onClick={handleApplySearch}
          >
            Apply Price
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-9"
            onClick={clearAll}
          >
            <X className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </div>
    </div>
  );
}
