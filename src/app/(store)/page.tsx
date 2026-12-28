import Link from "next/link";
import {
  ArrowRight,
  Gem,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { toNumber } from "@/lib/money";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { ProductCard, type ProductCardData } from "@/components/products/ProductCard";

export const dynamic = "force-dynamic";

function mapProduct(p: {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string | null;
  regularPrice: { toString(): string };
  salePrice: { toString(): string } | null;
  stock: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isDemoData: boolean;
  category: { name: string; slug: string };
  images: { url: string }[];
  variants: { id: string }[];
}): ProductCardData {
  return {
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
  };
}

export default async function HomePage() {
  const settings = await getStoreSettings();

  const [banners, categories, trendingRaw, newArrivalsRaw, bestSellersRaw] =
    await Promise.all([
      prisma.banner
        .findMany({
          where: { isActive: true, placement: "HERO" },
          orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
          take: 3,
        })
        .catch(() => []),
      prisma.category
        .findMany({
          where: { isActive: true, parentId: null, isFeatured: true },
          orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
          take: 6,
        })
        .catch(() => []),
      prisma.product
        .findMany({
          where: { isActive: true, isTrending: true },
          include: {
            category: { select: { name: true, slug: true } },
            images: {
              orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
              take: 1,
            },
            variants: { where: { isActive: true }, select: { id: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 4,
        })
        .catch(() => []),
      prisma.product
        .findMany({
          where: { isActive: true, isNewArrival: true },
          include: {
            category: { select: { name: true, slug: true } },
            images: {
              orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
              take: 1,
            },
            variants: { where: { isActive: true }, select: { id: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 4,
        })
        .catch(() => []),
      prisma.product
        .findMany({
          where: { isActive: true, isBestSeller: true },
          include: {
            category: { select: { name: true, slug: true } },
            images: {
              orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
              take: 1,
            },
            variants: { where: { isActive: true }, select: { id: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 4,
        })
        .catch(() => []),
    ]);

  const heroBanner = banners[0] ?? {
    title: "Discover Elegance. Shop Quality.",
    subtitle: `${settings.displayName} • ${settings.city}`,
    description:
      "Explore Artificial Jewellery, Glass Bangles, Branded Cosmetics, Beauty Parlour Products and Vardhman Wool.",
    imageUrl: "/images/banners/hero-main.jpg",
    ctaText: "Explore Collection",
    ctaUrl: "/products",
    secondaryCtaText: "Shop Now",
    secondaryCtaUrl: "/categories",
  };

  const whatsappUrl = buildWhatsAppUrl(
    buildGeneralEnquiryMessage(settings.displayName),
    settings.whatsappNumber
  );

  const trending = trendingRaw.map(mapProduct);
  const newArrivals = newArrivalsRaw.map(mapProduct);
  const bestSellers = bestSellersRaw.map(mapProduct);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: settings.displayName,
    description: settings.seoDescription,
    telephone: `+91-${settings.phone.replace(/\D/g, "").slice(-10)}`,
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.addressLine1,
      addressLocality: settings.city,
      addressRegion: settings.state,
      postalCode: settings.pincode,
      addressCountry: "IN",
    },
    sameAs: [settings.instagramUrl],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-charcoal-border bg-gradient-to-br from-obsidian via-luxury-black to-charcoal">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,rgba(198,163,106,0.16),transparent_55%)]" />
        <div className="container grid gap-10 py-14 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6 animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-champagne shadow-gold backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              {heroBanner.subtitle || `${settings.displayName} • ${settings.city}`}
            </div>

            <h1 className="font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-warm-white sm:text-5xl xl:text-6xl">
              {heroBanner.title}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-soft-gray sm:text-lg">
              {heroBanner.description}
            </p>

            <p className="text-sm font-medium italic text-gold/90">
              &ldquo;{settings.tagline}&rdquo;
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button asChild size="lg">
                <Link href={heroBanner.ctaUrl || "/products"}>
                  {heroBanner.ctaText || "Explore Collection"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="goldOutline" size="lg">
                <Link href={heroBanner.secondaryCtaUrl || "/categories"}>
                  {heroBanner.secondaryCtaText || "Shop Now"}
                </Link>
              </Button>
              <Button asChild variant="whatsapp" size="lg">
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
              </Button>
            </div>
          </div>

          {/* Right Editorial Photography Mosaic */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-3 sm:gap-4">
              <div className="col-span-7 overflow-hidden rounded-xl border border-gold/30 bg-charcoal shadow-luxury-card">
                <div className="aspect-[4/5] relative">
                  <img
                    src={heroBanner.imageUrl || "/images/banners/hero-main.jpg"}
                    alt={heroBanner.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent" />
                </div>
              </div>
              <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
                <div className="overflow-hidden rounded-xl border border-gold/25 bg-charcoal">
                  <div className="aspect-square">
                    <img
                      src="/images/categories/artificial-jewellery.jpg"
                      alt="Artificial Jewellery"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <div className="overflow-hidden rounded-xl border border-gold/25 bg-charcoal">
                  <div className="aspect-square">
                    <img
                      src="/images/categories/glass-bangles.jpg"
                      alt="Glass Bangles"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BRAND INTRODUCTION */}
      <section className="border-b border-charcoal-border bg-luxury-black py-12 sm:py-16">
        <div className="container max-w-4xl text-center space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
            Jagdalpur, Bastar • Chhattisgarh
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-warm-white">
            Welcome to {settings.displayName}
          </h2>
          <div className="gold-divider mx-auto max-w-xs" />
          <p className="text-sm sm:text-base leading-relaxed text-soft-gray">
            Dedicated to{" "}
            <span className="text-champagne font-medium">
              {settings.tagline}
            </span>
            , {settings.displayName} brings together curated Artificial
            Jewellery, shimmering Glass Bangles, Branded Cosmetics, Beauty
            Parlour Products, and Vardhman Wool — thoughtfully presented for
            everyday elegance and festive celebrations.
          </p>
        </div>
      </section>

      {/* FEATURED CATEGORIES */}
      <section className="container py-14 sm:py-20">
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold mb-2">
              Signature Departments
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-warm-white">
              Explore Our Collections
            </h2>
          </div>
          <Button asChild variant="goldOutline" size="sm">
            <Link href="/categories">
              All Categories
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {categories.length === 0 ? (
          <div className="luxury-surface p-10 text-center text-soft-gray">
            Categories are being set up. Add them from the Admin Dashboard.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-charcoal-border bg-gradient-to-b from-charcoal to-obsidian transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-gold"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-obsidian">
                  <img
                    src={cat.imageUrl || "/images/categories/new-arrivals.jpg"}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
                </div>
                <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
                  <div>
                    <h3 className="font-serif text-base font-semibold text-warm-white transition-colors group-hover:text-gold sm:text-xl">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="mt-1.5 line-clamp-2 text-sm text-soft-gray">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* TRENDING PRODUCTS */}
      {trending.length > 0 && (
        <section className="border-y border-charcoal-border bg-obsidian/70 py-14 sm:py-20">
          <div className="container">
            <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold mb-2">
                  Featured Selection
                </p>
                <h2 className="font-serif text-3xl font-semibold text-warm-white">
                  Trending Products
                </h2>
              </div>
              <Button asChild variant="goldOutline" size="sm">
                <Link href="/products?filter=trending">View All</Link>
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {trending.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  currencySymbol={settings.currencySymbol}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* NEW ARRIVALS */}
      {newArrivals.length > 0 && (
        <section className="container py-14 sm:py-20">
          <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold mb-2">
                Just Added
              </p>
              <h2 className="font-serif text-3xl font-semibold text-warm-white">
                New Arrivals
              </h2>
            </div>
            <Button asChild variant="goldOutline" size="sm">
              <Link href="/products?filter=new">View All</Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {newArrivals.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                currencySymbol={settings.currencySymbol}
              />
            ))}
          </div>
        </section>
      )}

      {/* SPECIAL COLLECTION SPOTLIGHT */}
      <section className="container py-6">
        <div className="grid gap-5 md:grid-cols-2">
          <Link
            href="/categories/branded-cosmetics"
            className="group relative overflow-hidden rounded-xl border border-gold/30 bg-charcoal min-h-[260px] flex items-end"
          >
            <img
              src="/images/categories/branded-cosmetics.jpg"
              alt="Branded Cosmetics Collection"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/50 to-transparent" />
            <div className="relative p-7 space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-gold">
                Beauty Essentials
              </p>
              <h3 className="font-serif text-2xl font-semibold text-warm-white">
                Branded Cosmetics
              </h3>
              <p className="text-sm text-soft-gray max-w-sm">
                Curated makeup, skincare, and daily essentials selected for
                quality and value.
              </p>
            </div>
          </Link>

          <Link
            href="/categories/vardhman-wool"
            className="group relative overflow-hidden rounded-xl border border-gold/30 bg-charcoal min-h-[260px] flex items-end"
          >
            <img
              src="/images/categories/vardhman-wool.jpg"
              alt="Vardhman Wool Collection"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/50 to-transparent" />
            <div className="relative p-7 space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-gold">
                Seasonal Craft
              </p>
              <h3 className="font-serif text-2xl font-semibold text-warm-white">
                Vardhman Wool
              </h3>
              <p className="text-sm text-soft-gray max-w-sm">
                Soft yarn textures and rich shades for knitting sweaters,
                shawls, and home crafts.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* BEST SELLERS */}
      {bestSellers.length > 0 && (
        <section className="container py-14 sm:py-20">
          <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold mb-2">
                Curated Picks
              </p>
              <h2 className="font-serif text-3xl font-semibold text-warm-white">
                Best Sellers
              </h2>
            </div>
            <Button asChild variant="goldOutline" size="sm">
              <Link href="/products?filter=bestseller">View All</Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {bestSellers.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                currencySymbol={settings.currencySymbol}
              />
            ))}
          </div>
        </section>
      )}

      {/* WHY CHOOSE US & SHOPPING BENEFITS */}
      <section className="border-y border-charcoal-border bg-obsidian py-14 sm:py-20">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              Our Promise
            </p>
            <h2 className="font-serif text-3xl font-semibold text-warm-white">
              Why Shop With {settings.displayName}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Gem,
                title: "Curated Quality",
                desc: "Every collection—from jewellery to beauty essentials—reflects dependable retail quality.",
              },
              {
                icon: Tag,
                title: "Reasonable Rates",
                desc: "Honest pricing guided by our founding promise: Best Quality with Reasonable Rate.",
              },
              {
                icon: Store,
                title: "In-Store & Online",
                desc: "Browse online and order for configured delivery or convenient store pickup in Jagdalpur.",
              },
              {
                icon: ShieldCheck,
                title: "Direct Support",
                desc: "Connect directly with our store on WhatsApp for enquiries, shades, sizes, or order help.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="luxury-surface p-6 text-center space-y-3 hover:border-gold/40 transition-colors"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-warm-white">
                  {item.title}
                </h3>
                <p className="text-sm text-soft-gray leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INSTAGRAM & WHATSAPP CTA */}
      <section className="container py-14 sm:py-20">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="luxury-surface p-8 flex flex-col justify-between gap-6 border-gold/25">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gold">
                <Instagram className="h-4 w-4" />
                Instagram
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-warm-white">
                Follow {settings.instagramHandle}
              </h3>
              <p className="text-sm text-soft-gray leading-relaxed">
                Stay updated with our latest arrivals, festive bangle sets,
                jewellery styling, and cosmetics updates directly on Instagram.
              </p>
            </div>
            <div>
              <Button asChild variant="goldOutline">
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Instagram className="h-4 w-4" />
                  Visit Instagram Profile
                </a>
              </Button>
            </div>
          </div>

          <div className="rounded-lg border border-[#2AA45F]/35 bg-gradient-to-br from-[#0F2418] via-charcoal to-obsidian p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#52D187]">
                <MessageCircle className="h-4 w-4" />
                Direct WhatsApp Support
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-warm-white">
                Looking for a Specific Shade or Size?
              </h3>
              <p className="text-sm text-soft-gray leading-relaxed">
                Message {settings.displayName} directly on WhatsApp (+91{" "}
                {settings.phone.replace(/\D/g, "").slice(-10)}) for product
                availability, enquiries, or order assistance.
              </p>
            </div>
            <div>
              <Button asChild variant="whatsapp">
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* STORE INFORMATION */}
      <section className="container pb-6">
        <div className="luxury-surface p-8 border-gold/25">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gold text-sm font-semibold uppercase tracking-wider">
                <MapPin className="h-4 w-4" />
                Store Address
              </div>
              <p className="text-sm text-warm-white leading-relaxed">
                {settings.addressLine1}
                {settings.addressLine2 ? (
                  <>
                    <br />
                    {settings.addressLine2}
                  </>
                ) : null}
                <br />
                {settings.state}, {settings.country} - {settings.pincode}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gold text-sm font-semibold uppercase tracking-wider">
                <Phone className="h-4 w-4" />
                Contact Details
              </div>
              <p className="text-sm text-warm-white">
                Proprietor: {settings.ownerName}
                <br />
                Mobile / WhatsApp: +91{" "}
                {settings.phone.replace(/\D/g, "").slice(-10)}
                <br />
                Email: {settings.email}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gold text-sm font-semibold uppercase tracking-wider">
                <Store className="h-4 w-4" />
                Visit or Enquire
              </div>
              <p className="text-sm text-soft-gray leading-relaxed">
                {settings.businessHours ||
                  "Contact the store via phone or WhatsApp for current opening hours."}
              </p>
              <Button asChild variant="goldOutline" size="sm" className="mt-2">
                <Link href="/contact">Contact Page</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
