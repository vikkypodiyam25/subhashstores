import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { getCurrentUser } from "@/lib/auth-guards";
import { toNumber } from "@/lib/money";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";
import { ProductReviewsSection } from "@/components/products/ProductReviewsSection";
import { ProductCard } from "@/components/products/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: { where: { isPrimary: true }, take: 1 },
    },
  });
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.seoTitle || product.name,
    description:
      product.seoDescription ||
      product.shortDescription ||
      product.description.slice(0, 155),
    openGraph: {
      title: product.name,
      description: product.shortDescription || product.description.slice(0, 155),
      images: product.images[0]?.url ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [settings, user, product] = await Promise.all([
    getStoreSettings(),
    getCurrentUser(),
    prisma.product.findUnique({
      where: { slug, isActive: true },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }] },
        variants: { where: { isActive: true }, orderBy: { createdAt: "asc" } },
        reviews: {
          where: { isApproved: true },
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
          take: 20,
        },
      },
    }),
  ]);

  if (!product) notFound();

  const related = await prisma.product.findMany({
    where: {
      isActive: true,
      categoryId: product.categoryId,
      NOT: { id: product.id },
    },
    include: {
      category: { select: { name: true, slug: true } },
      images: {
        orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
        take: 1,
      },
      variants: { where: { isActive: true }, select: { id: true } },
    },
    take: 4,
    orderBy: { createdAt: "desc" },
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description,
    image: product.images.map((i) => i.url),
    offers: {
      "@type": "Offer",
      priceCurrency: settings.currency,
      price: toNumber(product.salePrice ?? product.regularPrice),
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="container py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs text-soft-gray">
        <Link href="/" className="hover:text-gold">
          Home
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-gold">
          Products
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${product.category.slug}`}
          className="hover:text-gold"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-gold truncate max-w-[260px]">{product.name}</span>
      </nav>

      <ProductDetailClient
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          brand: product.brand,
          shortDescription: product.shortDescription,
          description: product.description,
          regularPrice: toNumber(product.regularPrice),
          salePrice: product.salePrice ? toNumber(product.salePrice) : null,
          stock: product.stock,
          categoryName: product.category.name,
          categorySlug: product.category.slug,
          isDemoData: product.isDemoData,
          images: product.images.map((i) => ({
            id: i.id,
            url: i.url,
            altText: i.altText,
          })),
          variants: product.variants.map((v) => ({
            id: v.id,
            sku: v.sku,
            type: v.type,
            name: v.name,
            value: v.value,
            regularPrice: v.regularPrice ? toNumber(v.regularPrice) : null,
            salePrice: v.salePrice ? toNumber(v.salePrice) : null,
            stock: v.stock,
            imageUrl: v.imageUrl,
          })),
        }}
        storeName={settings.displayName}
        whatsappNumber={settings.whatsappNumber}
        currencySymbol={settings.currencySymbol}
      />

      <ProductReviewsSection
        productId={product.id}
        isLoggedIn={!!user}
        reviews={product.reviews.map((r) => ({
          id: r.id,
          rating: r.rating,
          title: r.title,
          comment: r.comment,
          isVerifiedPurchase: r.isVerifiedPurchase,
          createdAt: r.createdAt.toISOString(),
          userName: r.user.name,
        }))}
      />

      {related.length > 0 && (
        <section className="mt-16 border-t border-charcoal-border pt-12">
          <div className="mb-8 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              You May Also Like
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-warm-white">
              Related Products
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((p) => (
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
                  isDemoData: p.isDemoData,
                  hasVariants: p.variants.length > 0,
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
