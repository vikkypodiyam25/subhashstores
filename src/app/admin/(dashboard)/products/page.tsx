import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deleteProductAction } from "@/actions/admin";
import { getStoreSettings } from "@/lib/settings";
import { formatCurrency } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DeleteActionButton } from "@/components/admin/DeleteButton";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  const [settings, products] = await Promise.all([
    getStoreSettings(),
    prisma.product.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { sku: { contains: q, mode: "insensitive" } },
            ],
          }
        : undefined,
      include: {
        category: { select: { name: true } },
        images: {
          orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
          take: 1,
        },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Catalog Management
          </p>
          <h1 className="font-serif text-3xl font-semibold">
            Products ({products.length})
          </h1>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">
            <Plus className="h-4 w-4" /> Add Product
          </Link>
        </Button>
      </div>

      <form className="flex max-w-md gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search product name or SKU..."
          className="h-10 flex-1 rounded-md border border-charcoal-border bg-obsidian px-3 text-sm text-warm-white focus:border-gold focus:outline-none"
        />
        <Button type="submit" variant="goldOutline" size="sm">
          Search
        </Button>
      </form>

      <div className="luxury-surface overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-charcoal-border text-left text-xs uppercase tracking-wider text-soft-gray">
              <th className="p-4">Product</th>
              <th className="p-4">SKU</th>
              <th className="p-4">Category</th>
              <th className="p-4 text-right">Price</th>
              <th className="p-4 text-right">Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal-border/60">
            {products.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-10 text-center text-soft-gray">
                  No products found. Click &ldquo;Add Product&rdquo; to add real store items.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-charcoal-light/40">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          p.images[0]?.url || "/images/categories/new-arrivals.jpg"
                        }
                        alt={p.name}
                        className="h-11 w-11 rounded border border-charcoal-border object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-warm-white truncate max-w-[240px]">
                          {p.name}
                        </p>
                        {p.isDemoData && (
                          <Badge variant="warning" className="text-[10px] mt-0.5">
                            DEV DEMO
                          </Badge>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-mono text-xs text-soft-gray">
                    {p.sku}
                  </td>
                  <td className="p-4 text-soft-gray">{p.category.name}</td>
                  <td className="p-4 text-right">
                    <span className="font-semibold text-gold">
                      {formatCurrency(
                        p.salePrice ?? p.regularPrice,
                        settings.currencySymbol
                      )}
                    </span>
                    {p.salePrice && (
                      <span className="block text-[11px] text-soft-gray line-through">
                        {formatCurrency(p.regularPrice, settings.currencySymbol)}
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <Badge
                      variant={
                        p.stock === 0
                          ? "danger"
                          : p.stock <= p.lowStockThreshold
                          ? "warning"
                          : "success"
                      }
                    >
                      {p.stock}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <Badge variant={p.isActive ? "success" : "secondary"}>
                      {p.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-1">
                      <Button asChild size="iconSm" variant="ghost">
                        <Link
                          href={`/admin/products/${p.id}`}
                          aria-label="Edit product"
                        >
                          <Pencil className="h-4 w-4 text-gold" />
                        </Link>
                      </Button>
                      <DeleteActionButton
                        id={p.id}
                        action={deleteProductAction}
                        label="product"
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
