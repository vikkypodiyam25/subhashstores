import { Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { formatCurrency, toNumber } from "@/lib/money";
import { ORDER_STATUS_LABELS } from "@/lib/rbac";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const [settings, statusGroups, totalRevenueAgg, topProducts, totalStockAgg] =
    await Promise.all([
      getStoreSettings(),
      prisma.order.groupBy({
        by: ["status"],
        _count: { id: true },
        _sum: { total: true },
      }),
      prisma.order.aggregate({
        where: { status: { not: "CANCELLED" } },
        _sum: { total: true, discountAmount: true, deliveryCharge: true },
        _count: { id: true },
      }),
      prisma.orderItem.groupBy({
        by: ["productName", "productSku"],
        _sum: { quantity: true, totalPrice: true },
        orderBy: { _sum: { totalPrice: "desc" } },
        take: 10,
      }),
      prisma.product.aggregate({
        where: { isActive: true },
        _sum: { stock: true },
        _count: { id: true },
      }),
    ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Analytics &amp; Exports
          </p>
          <h1 className="font-serif text-3xl font-semibold">Sales Reports</h1>
        </div>
        <div className="flex gap-2">
          <Button asChild size="sm" variant="goldOutline">
            <a href="/api/admin/orders/export">
              <Download className="h-4 w-4" /> Orders CSV
            </a>
          </Button>
          <Button asChild size="sm" variant="goldOutline">
            <a href="/api/admin/inventory/export">
              <Download className="h-4 w-4" /> Inventory CSV
            </a>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="luxury-surface p-5">
          <p className="text-xs uppercase text-soft-gray">Gross Revenue</p>
          <p className="text-2xl font-bold text-gold mt-1">
            {formatCurrency(
              totalRevenueAgg._sum.total ?? 0,
              settings.currencySymbol
            )}
          </p>
        </div>
        <div className="luxury-surface p-5">
          <p className="text-xs uppercase text-soft-gray">Valid Orders</p>
          <p className="text-2xl font-bold mt-1">{totalRevenueAgg._count.id}</p>
        </div>
        <div className="luxury-surface p-5">
          <p className="text-xs uppercase text-soft-gray">Discounts Given</p>
          <p className="text-2xl font-bold mt-1">
            {formatCurrency(
              totalRevenueAgg._sum.discountAmount ?? 0,
              settings.currencySymbol
            )}
          </p>
        </div>
        <div className="luxury-surface p-5">
          <p className="text-xs uppercase text-soft-gray">Active Stock Units</p>
          <p className="text-2xl font-bold mt-1">
            {totalStockAgg._sum.stock ?? 0}
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="luxury-surface p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-gold">
            Orders by Status
          </h2>
          {statusGroups.length === 0 ? (
            <p className="text-sm text-soft-gray">No order data yet.</p>
          ) : (
            <div className="space-y-3">
              {statusGroups.map((g) => (
                <div
                  key={g.status}
                  className="flex items-center justify-between border-b border-charcoal-border/60 pb-2 text-sm"
                >
                  <span>{ORDER_STATUS_LABELS[g.status]}</span>
                  <div className="text-right">
                    <span className="font-semibold text-gold mr-3">
                      {formatCurrency(
                        toNumber(g._sum.total ?? 0),
                        settings.currencySymbol
                      )}
                    </span>
                    <span className="text-xs text-soft-gray">
                      ({g._count.id} orders)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="luxury-surface p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-gold">
            Top Products by Revenue
          </h2>
          {topProducts.length === 0 ? (
            <p className="text-sm text-soft-gray">No sales recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {topProducts.map((p) => (
                <div
                  key={p.productSku}
                  className="flex items-center justify-between border-b border-charcoal-border/60 pb-2 text-sm"
                >
                  <div className="min-w-0 pr-3">
                    <p className="truncate font-medium">{p.productName}</p>
                    <p className="text-[11px] text-soft-gray">
                      SKU: {p.productSku} • {p._sum.quantity ?? 0} sold
                    </p>
                  </div>
                  <span className="font-semibold text-gold shrink-0">
                    {formatCurrency(
                      toNumber(p._sum.totalPrice ?? 0),
                      settings.currencySymbol
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
