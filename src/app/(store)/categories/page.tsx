import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Categories",
  description:
    "Explore all product categories at New Subhash General Stores, Jagdalpur.",
};

export default async function CategoriesPage() {
  const [settings, categories] = await Promise.all([
    getStoreSettings(),
    prisma.category.findMany({
      where: { isActive: true, parentId: null },
      include: {
        children: {
          where: { isActive: true },
          orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
        },
        _count: { select: { products: true } },
      },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  return (
    <div className="container py-10 sm:py-16">
      <div className="mb-10 max-w-2xl space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          {settings.displayName}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-warm-white">
          Shop by Category
        </h1>
        <p className="text-sm text-soft-gray">
          Discover our departments from Artificial Jewellery and Glass Bangles
          to Branded Cosmetics, Beauty Parlour Products, and Vardhman Wool.
        </p>
      </div>

      {categories.length === 0 ? (
        <div className="luxury-surface p-12 text-center text-soft-gray">
          No categories available yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="group overflow-hidden rounded-2xl border border-charcoal-border bg-gradient-to-b from-charcoal to-obsidian transition-all duration-300 hover:-translate-y-1 hover:border-gold/55 hover:shadow-gold"
            >
              <Link href={`/categories/${cat.slug}`} className="block">
                <div className="relative aspect-[4/3] overflow-hidden bg-obsidian">
                  <img
                    src={cat.imageUrl || "/images/categories/new-arrivals.jpg"}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent" />
                </div>
                <div className="space-y-2 p-3 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-serif text-base font-semibold text-warm-white transition-colors group-hover:text-gold sm:text-xl">
                      {cat.name}
                    </h2>
                    <span className="text-xs text-soft-gray">
                      {cat._count.products} item(s)
                    </span>
                  </div>
                  {cat.description && (
                    <p className="text-sm text-soft-gray line-clamp-2">
                      {cat.description}
                    </p>
                  )}
                  <span className="inline-flex items-center gap-1.5 pt-2 text-xs font-semibold uppercase tracking-[0.15em] text-gold">
                    Explore Collection <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
              {cat.children.length > 0 && (
                <div className="border-t border-charcoal-border/80 px-5 py-3 flex flex-wrap gap-2">
                  {cat.children.map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/categories/${sub.slug}`}
                      className="rounded-full border border-charcoal-border bg-obsidian px-2.5 py-1 text-[11px] text-soft-gray hover:border-gold hover:text-gold"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
