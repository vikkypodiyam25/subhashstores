import Link from "next/link";
import { Suspense } from "react";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { toNumber } from "@/lib/money";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductFiltersBar } from "@/components/products/ProductFiltersBar";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop All Products",
  description:
    "Browse Artificial Jewellery, Glass Bangles, Branded Cosmetics, Beauty Parlour Products, and Vardhman Wool at New Subhash General Stores, Jagdalpur.",
};

const PAGE_SIZE = 12;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const categorySlug = typeof sp.category === "string" ? sp.category.trim() : "";
  const filter = typeof sp.filter === "string" ? sp.filter.trim() : "";
  const sort = typeof sp.sort === "string" ? sp.sort : "newest";
  const availability = typeof sp.availability === "string" ? sp.availability : "all";
  const minPrice = typeof sp.minPrice === "string" ? Number(sp.minPrice) : NaN;
  const maxPrice = typeof sp.maxPrice === "string" ? Number(sp.maxPrice) : NaN;
  const page = Math.max(1, Number(typeof sp.page === "string" ? sp.page : "1") || 1);

  const where: Prisma.ProductWhereInput = { isActive: true };

  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { sku: { contains: q, mode: "insensitive" } },
      { brand: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { category: { name: { contains: q, mode: "insensitive" } } },
    ];
  }

  if (categorySlug) {
    where.AND = [
      {
        OR: [
          { category: { slug: categorySlug } },
          { subcategory: { slug: categorySlug } },
        ],
      },
    ];
  }

  if (filter === "trending") where.isTrending = true;
  if (filter === "new") where.isNewArrival = true;
  if (filter === "bestseller") where.isBestSeller = true;
  if (availability === "in_stock") where.stock = { gt: 0 };

  if (!Number.isNaN(minPrice) && minPrice >= 0) {
    where.regularPrice = {
      ...(where.regularPrice as Prisma.DecimalFilter | undefined),
      gte: minPrice,
    };
  }
  if (!Number.isNaN(maxPrice) && maxPrice > 0) {
    where.regularPrice = {
      ...(where.regularPrice as Prisma.DecimalFilter | undefined),
      lte: maxPrice,
    };
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sort === "price_asc"
      ? { regularPrice: "asc" }
      : sort === "price_desc"
      ? { regularPrice: "desc" }
      : { createdAt: "desc" };

  const [settings, categories, totalCount, products] = await Promise.all([
    getStoreSettings(),
    prisma.category.findMany({
      where: { isActive: true },
      select: { id: true, name: true, slug: true, parentId: true },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    }),
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: {
        category: { select: { name: true, slug: true } },
        images: {
          orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
          take: 1,
        },
        variants: { where: { isActive: true }, select: { id: true } },
      },
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div className="container py-10 sm:py-14">
      <div className="mb-8 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          {settings.displayName}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-warm-white">
          {q
            ? `Search Results for "${q}"`
            : filter === "trending"
            ? "Trending Products"
            : filter === "new"
            ? "New Arrivals"
            : filter === "bestseller"
            ? "Best Sellers"
            : "Shop All Products"}
        </h1>
        <p className="text-sm text-soft-gray">
          Showing {products.length} of {totalCount} product(s)
        </p>
      </div>

      <Suspense fallback={null}>
        <ProductFiltersBar categories={categories} />
      </Suspense>

      {products.length === 0 ? (
        <div className="luxury-surface p-12 text-center space-y-4">
          <h2 className="font-serif text-2xl text-warm-white">
            No products found
          </h2>
          <p className="text-sm text-soft-gray max-w-md mx-auto">
            Try adjusting your search or filters, or explore another category.
          </p>
          <Button asChild variant="goldOutline">
            <Link href="/products">Clear Filters</Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard
                key={p.id}
                currencySymbol={settings.currencySymbol}
                product={{
                  id: p.id,
                  name: p.name,
                  slug: p.slug,
                  sku: p.sku,
                  shortDescription: p.shortDescription,
                  regularPrice: toNumber(p.regularPrice),
                  salePrice: p.salePrice ? toNumber(p.salePrice) : null,
                  stock: p.stock,
                  categoryName: p.category.name,
                  categorySlug: p.category.slug,
                  imageUrl: p.images[0]?.url || "/images/categories/new-arrivals.jpg",
                  isFeatured: p.isFeatured,
                  isNewArrival: p.isNewArrival,
                  isDemoData: p.isDemoData,
                  hasVariants: p.variants.length > 0,
                }}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => {
                const params = new URLSearchParams();
                if (q) params.set("q", q);
                if (categorySlug) params.set("category", categorySlug);
                if (filter) params.set("filter", filter);
                if (sort) params.set("sort", sort);
                if (availability !== "all") params.set("availability", availability);
                params.set("page", String(pg));
                return (
                  <Button
                    key={pg}
                    asChild
                    size="sm"
                    variant={pg === page ? "default" : "outline"}
                  >
                    <Link href={`/products?${params.toString()}`}>{pg}</Link>
                  </Button>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
