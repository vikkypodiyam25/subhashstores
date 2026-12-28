import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/money";
import { ProductFormClient } from "@/components/admin/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [categories, product] = await Promise.all([
    prisma.category.findMany({
      select: { id: true, name: true, parentId: true },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    }),
    prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { displayOrder: "asc" } },
        variants: { orderBy: { createdAt: "asc" } },
      },
    }),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs text-gold hover:underline"
        >
          ← Back to Products
        </Link>
        <h1 className="font-serif text-3xl font-semibold mt-1">Edit Product</h1>
      </div>

      <ProductFormClient
        categories={categories}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          shortDescription: product.shortDescription || "",
          description: product.description,
          brand: product.brand || "",
          regularPrice: String(toNumber(product.regularPrice)),
          salePrice: product.salePrice ? String(toNumber(product.salePrice)) : "",
          stock: String(product.stock),
          lowStockThreshold: String(product.lowStockThreshold),
          categoryId: product.categoryId,
          subcategoryId: product.subcategoryId || "",
          isFeatured: product.isFeatured,
          isNewArrival: product.isNewArrival,
          isTrending: product.isTrending,
          isBestSeller: product.isBestSeller,
          isActive: product.isActive,
          tags: product.tags.join(", "),
          seoTitle: product.seoTitle || "",
          seoDescription: product.seoDescription || "",
          images: product.images.map((i) => ({
            url: i.url,
            altText: i.altText || "",
            isPrimary: i.isPrimary,
          })),
          variants: product.variants.map((v) => ({
            id: v.id,
            sku: v.sku,
            type: v.type,
            name: v.name,
            value: v.value,
            regularPrice: v.regularPrice ? String(toNumber(v.regularPrice)) : "",
            salePrice: v.salePrice ? String(toNumber(v.salePrice)) : "",
            stock: String(v.stock),
            imageUrl: v.imageUrl || "",
            isActive: v.isActive,
          })),
        }}
      />
    </div>
  );
}
