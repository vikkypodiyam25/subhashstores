import { prisma } from "@/lib/prisma";
import { CategoriesManagerClient } from "@/components/admin/CategoriesManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Catalog Organization
        </p>
        <h1 className="font-serif text-3xl font-semibold">
          Categories &amp; Subcategories
        </h1>
      </div>
      <CategoriesManagerClient categories={categories} />
    </div>
  );
}
