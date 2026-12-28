import fs from "fs";
import path from "path";
import { PrismaClient, Prisma } from "@prisma/client";

function loadEnvFile() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const prisma = new PrismaClient();

async function seedStoreSettings() {
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      displayName: "New Subhash General Stores",
      businessName: "New Subhash General Store",
      ownerName: "Deepak Jain",
      tagline: "Best Quality with Reasonable Rate",
      phone: "9009446633",
      whatsappNumber: "919009446633",
      email: "deepakjain4001@gmail.com",
      addressLine1: "High School Road, Infront of Hata Ground",
      addressLine2: "Jagdalpur, District Bastar",
      city: "Jagdalpur",
      district: "Bastar",
      state: "Chhattisgarh",
      pincode: "494001",
      country: "India",
      instagramHandle: "@jain_deepak",
      instagramUrl: "https://www.instagram.com/jain_deepak/",
      currency: "INR",
      currencySymbol: "₹",
      taxEnabled: false,
      taxRate: new Prisma.Decimal("0.00"),
      taxLabel: "GST",
      codEnabled: true,
      payAtStoreEnabled: true,
      upiManualEnabled: false,
      deliveryEnabled: true,
      pickupEnabled: true,
      deliveryCharge: new Prisma.Decimal("0.00"),
      minOrderValue: new Prisma.Decimal("0.00"),
      announcementText:
        "New Subhash General Stores — Best Quality with Reasonable Rate | High School Road, Jagdalpur",
      announcementActive: true,
      seoTitle:
        "New Subhash General Stores | Artificial Jewellery, Glass Bangles & Cosmetics — Jagdalpur",
      seoDescription:
        "Best Quality with Reasonable Rate. Explore Artificial Jewellery, Glass Bangles, Branded Cosmetics, Beauty Parlour Products & Vardhman Wool at New Subhash General Stores, Jagdalpur, Bastar.",
      ogImageUrl: "/images/banners/hero-main.jpg",
      developedBy: "Mirror Infotech Team",
    },
  });
  console.log("✓ Store settings initialized");
}

async function seedCategories() {
  const mainCategories = [
    {
      name: "Artificial Jewellery",
      slug: "artificial-jewellery",
      description:
        "Explore necklaces, earrings, bridal sets, and everyday imitation jewellery.",
      imageUrl: "/images/banners/hero-main.jpg",
      displayOrder: 1,
      isFeatured: true,
      isMerchandising: false,
      seoTitle: "Artificial Jewellery | New Subhash General Stores, Jagdalpur",
      seoDescription:
        "Discover Artificial Jewellery at New Subhash General Stores, Jagdalpur.",
    },
    {
      name: "Glass Bangles",
      slug: "glass-bangles",
      description:
        "Traditional and festive glass bangles in vibrant colours and designs.",
      imageUrl: "/images/categories/glass-bangles.jpg",
      displayOrder: 2,
      isFeatured: true,
      isMerchandising: false,
      seoTitle: "Glass Bangles | New Subhash General Stores, Jagdalpur",
      seoDescription:
        "Shop festive and daily-wear Glass Bangles at New Subhash General Stores, Jagdalpur.",
    },
    {
      name: "Branded Cosmetics",
      slug: "branded-cosmetics",
      description:
        "Curated makeup, skincare, and daily beauty essentials from trusted brands.",
      imageUrl: "/images/categories/branded-cosmetics.jpg",
      displayOrder: 3,
      isFeatured: true,
      isMerchandising: false,
      seoTitle: "Branded Cosmetics | New Subhash General Stores, Jagdalpur",
      seoDescription:
        "Browse Branded Cosmetics at New Subhash General Stores, Jagdalpur.",
    },
    {
      name: "Beauty Parlour Products",
      slug: "beauty-parlour-products",
      description:
        "Professional salon supplies, brushes, facial care, and parlour essentials.",
      imageUrl: "/images/categories/beauty-parlour.svg",
      displayOrder: 4,
      isFeatured: true,
      isMerchandising: false,
      seoTitle: "Beauty Parlour Products | New Subhash General Stores, Jagdalpur",
      seoDescription:
        "Quality Beauty Parlour Products at New Subhash General Stores, Jagdalpur.",
    },
    {
      name: "Vardhman Wool",
      slug: "vardhman-wool",
      description:
        "Soft knitting wool and yarn shades for sweaters, shawls, and craftwork.",
      imageUrl: "/images/categories/vardhman-wool.jpg",
      displayOrder: 5,
      isFeatured: true,
      isMerchandising: false,
      seoTitle: "Vardhman Wool | New Subhash General Stores, Jagdalpur",
      seoDescription:
        "Explore Vardhman Wool collections at New Subhash General Stores, Jagdalpur.",
    },
    {
      name: "New Arrivals",
      slug: "new-arrivals",
      description:
        "Merchandising collection showcasing recently added items in store.",
      imageUrl: "/images/categories/new-arrivals.jpg",
      displayOrder: 6,
      isFeatured: true,
      isMerchandising: true,
      seoTitle: "New Arrivals | New Subhash General Stores, Jagdalpur",
      seoDescription: "Browse newly added products at New Subhash General Stores.",
    },
    {
      name: "Trending Products",
      slug: "trending-products",
      description:
        "Merchandising collection featuring popular seasonal selections.",
      imageUrl: "/images/categories/glass-bangles.jpg",
      displayOrder: 7,
      isFeatured: false,
      isMerchandising: true,
      seoTitle: "Trending Products | New Subhash General Stores, Jagdalpur",
      seoDescription: "Explore trending selections at New Subhash General Stores.",
    },
    {
      name: "Best Sellers",
      slug: "best-sellers",
      description:
        "Merchandising collection curated by the store administrator.",
      imageUrl: "/images/categories/artificial-jewellery.jpg",
      displayOrder: 8,
      isFeatured: false,
      isMerchandising: true,
      seoTitle: "Best Sellers | New Subhash General Stores, Jagdalpur",
      seoDescription: "Explore curated best sellers at New Subhash General Stores.",
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of mainCategories) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categoryMap.set(cat.slug, saved.id);
  }

  console.log(`✓ ${categoryMap.size} official categories initialized`);
  return categoryMap;
}

async function seedBanners() {
  const existing = await prisma.banner.count();
  if (existing > 0) {
    console.log(`• Banners already present (${existing}), skipping`);
    return;
  }

  await prisma.banner.create({
    data: {
      title: "Discover Elegance. Shop Quality.",
      subtitle: "New Subhash General Stores • Jagdalpur",
      description:
        "Explore Artificial Jewellery, Glass Bangles, Branded Cosmetics, Beauty Parlour Products and Vardhman Wool.",
      imageUrl: "/images/categories/artificial-jewellery.jpg",
      ctaText: "Explore Collection",
      ctaUrl: "/products",
      secondaryCtaText: "Shop Now",
      secondaryCtaUrl: "/categories",
      placement: "HERO",
      displayOrder: 1,
      isActive: true,
    },
  });
  console.log("✓ Default hero banner initialized");
}

async function seedDevelopmentDemoProducts(categoryMap: Map<string, string>) {
  // Strictly gated to non-production development seed runs.
  // All demo items are flagged with `isDemoData: true` and clearly labeled "[DEV DEMO]"
  // so real commercial inventory is never confused with placeholder records.
  if (
    process.env.NODE_ENV === "production" ||
    process.env.SEED_DEMO_DATA !== "true"
  ) {
    console.log(
      "• Demo products skipped (set SEED_DEMO_DATA=true in development to populate sample records)"
    );
    return;
  }

  const demoItems = [
    {
      name: "[DEMO] Gold-Tone Kundan Style Necklace Set",
      slug: "demo-kundan-style-necklace-set",
      sku: "DEMO-AJ-001",
      categorySlug: "artificial-jewellery",
      shortDescription: "Development placeholder — replace with real store inventory.",
      description:
        "Clearly marked development seed item demonstrating product details, gallery, wishlist, cart, and order workflow for Artificial Jewellery. Replace or delete this item from Admin Dashboard before going live.",
      regularPrice: "1499.00",
      salePrice: "1199.00",
      stock: 15,
      imageUrl: "/images/categories/artificial-jewellery.jpg",
      isFeatured: true,
      isNewArrival: true,
      isTrending: true,
      isBestSeller: true,
      variants: [
        { sku: "DEMO-AJ-001-GLD", type: "COLOR" as const, name: "Finish", value: "Antique Gold", stock: 8 },
        { sku: "DEMO-AJ-001-RBY", type: "COLOR" as const, name: "Finish", value: "Ruby Accent", stock: 7 },
      ],
    },
    {
      name: "[DEMO] Festive Glass Bangles Set",
      slug: "demo-festive-glass-bangles-set",
      sku: "DEMO-GB-001",
      categorySlug: "glass-bangles",
      shortDescription: "Development placeholder — replace with real store inventory.",
      description:
        "Clearly marked development seed item showcasing Glass Bangles with size variants. Replace or delete from Admin Dashboard before production launch.",
      regularPrice: "450.00",
      salePrice: "349.00",
      stock: 24,
      imageUrl: "/images/categories/glass-bangles.jpg",
      isFeatured: true,
      isNewArrival: true,
      isTrending: true,
      isBestSeller: false,
      variants: [
        { sku: "DEMO-GB-001-24", type: "SIZE" as const, name: "Size", value: "2.4", stock: 8 },
        { sku: "DEMO-GB-001-26", type: "SIZE" as const, name: "Size", value: "2.6", stock: 10 },
        { sku: "DEMO-GB-001-28", type: "SIZE" as const, name: "Size", value: "2.8", stock: 6 },
      ],
    },
    {
      name: "[DEMO] Matte Lipstick & Compact Trio",
      slug: "demo-matte-lipstick-compact-trio",
      sku: "DEMO-BC-001",
      categorySlug: "branded-cosmetics",
      shortDescription: "Development placeholder — replace with real store inventory.",
      description:
        "Clearly marked development seed item for Branded Cosmetics. Replace or delete from Admin Dashboard before going live.",
      regularPrice: "899.00",
      salePrice: null,
      stock: 18,
      imageUrl: "/images/categories/branded-cosmetics.jpg",
      isFeatured: true,
      isNewArrival: false,
      isTrending: true,
      isBestSeller: true,
      variants: [],
    },
    {
      name: "[DEMO] Salon Brush & Care Starter Kit",
      slug: "demo-salon-brush-care-kit",
      sku: "DEMO-BP-001",
      categorySlug: "beauty-parlour-products",
      shortDescription: "Development placeholder — replace with real store inventory.",
      description:
        "Clearly marked development seed item for Beauty Parlour Products. Replace or delete from Admin Dashboard before going live.",
      regularPrice: "1250.00",
      salePrice: "999.00",
      stock: 4,
      imageUrl: "/images/categories/beauty-parlour.svg",
      isFeatured: true,
      isNewArrival: true,
      isTrending: false,
      isBestSeller: true,
      variants: [],
    },
    {
      name: "[DEMO] Knitting Wool Pack (Assorted Shades)",
      slug: "demo-knitting-wool-pack",
      sku: "DEMO-VW-001",
      categorySlug: "vardhman-wool",
      shortDescription: "Development placeholder — replace with real store inventory.",
      description:
        "Clearly marked development seed item for Vardhman Wool with pack-size variant support. Replace or delete from Admin Dashboard before going live.",
      regularPrice: "620.00",
      salePrice: "540.00",
      stock: 20,
      imageUrl: "/images/categories/vardhman-wool.jpg",
      isFeatured: true,
      isNewArrival: true,
      isTrending: false,
      isBestSeller: false,
      variants: [
        { sku: "DEMO-VW-001-3P", type: "PACK_SIZE" as const, name: "Pack", value: "3 Balls", stock: 12 },
        { sku: "DEMO-VW-001-6P", type: "PACK_SIZE" as const, name: "Pack", value: "6 Balls", stock: 8 },
      ],
    },
    {
      name: "[DEMO] Antique Gold-Tone Jhumka Earrings",
      slug: "demo-antique-jhumka-earrings",
      sku: "DEMO-AJ-002",
      categorySlug: "artificial-jewellery",
      shortDescription: "Development placeholder — replace with real store inventory.",
      description:
        "Clearly marked development seed item for Artificial Jewellery earrings. Replace or delete from Admin Dashboard before going live.",
      regularPrice: "399.00",
      salePrice: "299.00",
      stock: 30,
      imageUrl: "/images/categories/new-arrivals.jpg",
      isFeatured: false,
      isNewArrival: true,
      isTrending: true,
      isBestSeller: true,
      variants: [],
    },
  ];

  for (const item of demoItems) {
    const categoryId = categoryMap.get(item.categorySlug);
    if (!categoryId) continue;

    const existing = await prisma.product.findUnique({ where: { sku: item.sku } });
    if (existing) continue;

    const product = await prisma.product.create({
      data: {
        name: item.name,
        slug: item.slug,
        sku: item.sku,
        shortDescription: item.shortDescription,
        description: item.description,
        regularPrice: new Prisma.Decimal(item.regularPrice),
        salePrice: item.salePrice ? new Prisma.Decimal(item.salePrice) : null,
        stock: item.stock,
        lowStockThreshold: 5,
        categoryId,
        isFeatured: item.isFeatured,
        isNewArrival: item.isNewArrival,
        isTrending: item.isTrending,
        isBestSeller: item.isBestSeller,
        isActive: true,
        isDemoData: true,
        tags: ["demo-data"],
        images: {
          create: [
            {
              url: item.imageUrl,
              altText: item.name,
              displayOrder: 0,
              isPrimary: true,
            },
          ],
        },
        variants: item.variants.length
          ? {
              create: item.variants.map((v) => ({
                sku: v.sku,
                type: v.type,
                name: v.name,
                value: v.value,
                stock: v.stock,
                isActive: true,
              })),
            }
          : undefined,
      },
    });

    await prisma.inventoryLedger.create({
      data: {
        productId: product.id,
        changeQuantity: item.stock,
        previousStock: 0,
        newStock: item.stock,
        reason: "INITIAL_STOCK",
        referenceType: "SEED_DEMO",
        note: "Initial development seed stock (demo data)",
      },
    });
  }

  console.log("✓ Development demo products seeded (all marked isDemoData: true)");
}

async function main() {
  console.log("\n=== Seeding New Subhash General Stores Database ===\n");
  await seedStoreSettings();
  const categoryMap = await seedCategories();
  await seedBanners();
  await seedDevelopmentDemoProducts(categoryMap);
  console.log("\nDatabase seed completed successfully.\n");
  console.log(
    "To create your secure Super Admin account (no hardcoded password), run:\n  npm run db:bootstrap-admin\n"
  );
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
