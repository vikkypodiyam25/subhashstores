import { Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InventoryAdjustClient } from "@/components/admin/InventoryAdjustClient";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const [products, ledger] = await Promise.all([
    prisma.product.findMany({
      include: { category: { select: { name: true } } },
      orderBy: [{ stock: "asc" }, { name: "asc" }],
      take: 200,
    }),
    prisma.inventoryLedger.findMany({
      include: {
        product: { select: { name: true, sku: true } },
        createdBy: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Stock Control
          </p>
          <h1 className="font-serif text-3xl font-semibold">
            Inventory &amp; Stock Ledger
          </h1>
        </div>
        <Button asChild variant="goldOutline" size="sm">
          <a href="/api/admin/inventory/export">
            <Download className="h-4 w-4" /> Export Inventory CSV
          </a>
        </Button>
      </div>

      {products.length > 0 && (
        <InventoryAdjustClient
          products={products.map((p) => ({
            id: p.id,
            name: p.name,
            sku: p.sku,
            stock: p.stock,
          }))}
        />
      )}

      <div className="luxury-surface overflow-x-auto">
        <div className="p-5 border-b border-charcoal-border">
          <h2 className="font-serif text-xl font-semibold text-gold">
            Current Stock Levels
          </h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-charcoal-border text-left text-xs uppercase tracking-wider text-soft-gray">
              <th className="p-4">SKU</th>
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4 text-right">Stock</th>
              <th className="p-4">Alert Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal-border/60">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="p-4 font-mono text-xs text-soft-gray">{p.sku}</td>
                <td className="p-4 font-medium">{p.name}</td>
                <td className="p-4 text-soft-gray">{p.category.name}</td>
                <td className="p-4 text-right font-semibold">{p.stock}</td>
                <td className="p-4">
                  <Badge
                    variant={
                      p.stock === 0
                        ? "danger"
                        : p.stock <= p.lowStockThreshold
                        ? "warning"
                        : "success"
                    }
                  >
                    {p.stock === 0
                      ? "Out of Stock"
                      : p.stock <= p.lowStockThreshold
                      ? "Low Stock"
                      : "Healthy"}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="luxury-surface overflow-x-auto">
        <div className="p-5 border-b border-charcoal-border">
          <h2 className="font-serif text-xl font-semibold text-gold">
            Recent Stock Ledger History
          </h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-charcoal-border text-left text-xs uppercase tracking-wider text-soft-gray">
              <th className="p-4">Date</th>
              <th className="p-4">Product</th>
              <th className="p-4">Reason</th>
              <th className="p-4 text-right">Change</th>
              <th className="p-4 text-right">Before → After</th>
              <th className="p-4">Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal-border/60">
            {ledger.map((l) => (
              <tr key={l.id}>
                <td className="p-4 text-xs text-soft-gray">
                  {formatDate(l.createdAt, true)}
                </td>
                <td className="p-4">
                  <p className="font-medium">{l.product.name}</p>
                  <p className="text-[11px] font-mono text-soft-gray">
                    {l.product.sku}
                  </p>
                </td>
                <td className="p-4 text-xs">{l.reason}</td>
                <td
                  className={`p-4 text-right font-semibold ${
                    l.changeQuantity > 0 ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {l.changeQuantity > 0 ? `+${l.changeQuantity}` : l.changeQuantity}
                </td>
                <td className="p-4 text-right text-xs text-soft-gray">
                  {l.previousStock} → {l.newStock}
                </td>
                <td className="p-4 text-xs text-soft-gray">{l.note || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
