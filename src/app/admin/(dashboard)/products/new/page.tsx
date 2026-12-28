import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductFormClient } from "@/components/admin/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({
    select: { id: true, name: true, parentId: true },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs text-gold hover:underline"
        >
          ← Back to Products
        </Link>
        <h1 className="font-serif text-3xl font-semibold mt-1">
          Add New Product
        </h1>
      </div>
      <ProductFormClient categories={categories} />
    </div>
  );
}
