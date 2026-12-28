import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { toNumber } from "@/lib/money";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductFiltersBar } from "@/components/products/ProductFiltersBar";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = await prisma.category.findUnique({ where: { slug } });
  if (!cat) return { title: "Category Not Found" };
  return {
    title: cat.seoTitle || cat.name,
    description:
      cat.seoDescription ||
      cat.description ||
      `Explore ${cat.name} at New Subhash General Stores, Jagdalpur.`,
  };
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const sort = typeof sp.sort === "string" ? sp.sort : "newest";
  const availability = typeof sp.availability === "string" ? sp.availability : "all";

  const [settings, category, allCategories] = await Promise.all([
    getStoreSettings(),
    prisma.category.findUnique({
      where: { slug, isActive: true },
      include: {
        children: { where: { isActive: true }, orderBy: { displayOrder: "asc" } },
      },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      select: { id: true, name: true, slug: true, parentId: true },
    }),
  ]);

  if (!category) notFound();

  const where: Prisma.ProductWhereInput = { isActive: true };

  if (slug === "new-arrivals") {
    where.isNewArrival = true;
  } else if (slug === "trending-products") {
    where.isTrending = true;
  } else if (slug === "best-sellers") {
    where.isBestSeller = true;
  } else {
    where.OR = [{ categoryId: category.id }, { subcategoryId: category.id }];
  }

  if (availability === "in_stock") where.stock = { gt: 0 };
  if (q) {
    where.AND = [
      {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { sku: { contains: q, mode: "insensitive" } },
        ],
      },
    ];
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sort === "price_asc"
      ? { regularPrice: "asc" }
      : sort === "price_desc"
      ? { regularPrice: "desc" }
      : { createdAt: "desc" };

  const products = await prisma.product.findMany({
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
    take: 48,
  });

  return (
    <div className="container py-10 sm:py-14">
      {/* Category Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-charcoal-border pb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-soft-gray">
            <Link href="/" className="hover:text-gold">
              Home
            </Link>
            <span>/</span>
            <Link href="/categories" className="hover:text-gold">
              Categories
            </Link>
            <span>/</span>
            <span className="text-gold">{category.name}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-warm-white">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-sm text-soft-gray">{category.description}</p>
          )}
          {category.children.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {category.children.map((sub) => (
                <Link
                  key={sub.id}
                  href={`/categories/${sub.slug}`}
                  className="rounded-full border border-gold/40 bg-charcoal px-3 py-1 text-xs text-champagne hover:bg-gold/10"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          )}
        </div>
        {category.imageUrl && (
          <img
            src={category.imageUrl}
            alt={category.name}
            className="h-28 w-28 sm:h-32 sm:w-32 rounded-xl border border-gold/30 object-cover shrink-0"
          />
        )}
      </div>

      <Suspense fallback={null}>
        <ProductFiltersBar
          categories={allCategories}
          basePath={`/categories/${slug}`}
        />
      </Suspense>

      {products.length === 0 ? (
        <div className="luxury-surface p-12 text-center space-y-4">
          <h2 className="font-serif text-2xl text-warm-white">
            No products in this collection yet
          </h2>
          <p className="text-sm text-soft-gray">
            Please check back soon or enquire directly with our store on WhatsApp.
          </p>
          <Button asChild variant="goldOutline">
            <Link href="/products">Browse All Products</Link>
          </Button>
        </div>
      ) : (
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
      )}
    </div>
  );
}
