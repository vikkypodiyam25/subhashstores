import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/money";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return NextResponse.json({ products: [], categories: [] });
  }

  try {
    const [products, categories] = await Promise.all([
      prisma.product.findMany({
        where: {
          isActive: true,
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { sku: { contains: q, mode: "insensitive" } },
            { brand: { contains: q, mode: "insensitive" } },
            { category: { name: { contains: q, mode: "insensitive" } } },
          ],
        },
        select: {
          id: true,
          name: true,
          slug: true,
          sku: true,
          regularPrice: true,
          salePrice: true,
          stock: true,
          category: { select: { name: true, slug: true } },
          images: {
            where: { isPrimary: true },
            select: { url: true },
            take: 1,
          },
        },
        take: 6,
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      }),
      prisma.category.findMany({
        where: {
          isActive: true,
          name: { contains: q, mode: "insensitive" },
        },
        select: { id: true, name: true, slug: true },
        take: 4,
      }),
    ]);

    return NextResponse.json({
      products: products.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        regularPrice: toNumber(p.regularPrice),
        salePrice: p.salePrice ? toNumber(p.salePrice) : null,
        stock: p.stock,
        categoryName: p.category.name,
        imageUrl: p.images[0]?.url || "/images/categories/new-arrivals.jpg",
      })),
      categories,
    });
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { products: [], categories: [], error: "Search unavailable" },
      { status: 500 }
    );
  }
}
