import Link from "next/link";
import {
  AlertTriangle,
  IndianRupee,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { formatCurrency, toNumber } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from "@/lib/rbac";
import { Button } from "@/components/ui/button";
import { SalesTrendChart } from "@/components/admin/SalesTrendChart";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const settings = await getStoreSettings();
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    totalCustomers,
    totalProducts,
    activeProducts,
    lowStockProducts,
    revenueAgg,
    recentOrders,
    trendOrders,
    bestSellersAgg,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { status: "DELIVERED" } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.findMany({
      where: { isActive: true, stock: { lte: 5 } },
      select: { id: true, name: true, sku: true, stock: true },
      orderBy: { stock: "asc" },
      take: 6,
    }),
    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" } },
      _sum: { total: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: since }, status: { not: "CANCELLED" } },
      select: { createdAt: true, total: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.orderItem.groupBy({
      by: ["productName", "productSku"],
      _sum: { quantity: true, totalPrice: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
  ]);

  const totalRevenue = toNumber(revenueAgg._sum.total ?? 0);

  // Group sales trends by day (real DB values only)
  const dayMap = new Map<string, { date: string; revenue: number; orders: number }>();
  for (const o of trendOrders) {
    const label = new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
    }).format(o.createdAt);
    const existing = dayMap.get(label) ?? { date: label, revenue: 0, orders: 0 };
    existing.revenue = Math.round((existing.revenue + toNumber(o.total)) * 100) / 100;
    existing.orders += 1;
    dayMap.set(label, existing);
  }
  const salesTrendData = Array.from(dayMap.values());

  const stats = [
    {
      label: "Total Revenue",
      value: formatCurrency(totalRevenue, settings.currencySymbol),
      sub: "Excl. cancelled orders",
      icon: IndianRupee,
    },
    {
      label: "Total Orders",
      value: totalOrders.toLocaleString("en-IN"),
      sub: `${pendingOrders} pending • ${completedOrders} delivered`,
      icon: ShoppingCart,
    },
    {
      label: "Total Customers",
      value: totalCustomers.toLocaleString("en-IN"),
      sub: "Registered accounts",
      icon: Users,
    },
    {
      label: "Products",
      value: `${activeProducts} / ${totalProducts}`,
      sub: `${lowStockProducts.length} low stock alerts`,
      icon: Package,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Overview
          </p>
          <h1 className="font-serif text-3xl font-semibold text-warm-white">
            Admin Dashboard
          </h1>
          <p className="text-xs text-soft-gray mt-1">
            All metrics reflect live PostgreSQL records.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild size="sm">
            <Link href="/admin/products/new">+ Add Product</Link>
          </Button>
          <Button asChild size="sm" variant="goldOutline">
            <Link href="/admin/orders">Manage Orders</Link>
          </Button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="luxury-surface p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-soft-gray">
                {s.label}
              </span>
              <s.icon className="h-4 w-4 text-gold" />
            </div>
            <p className="text-2xl font-bold text-warm-white">{s.value}</p>
            <p className="text-xs text-soft-gray">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Sales Trend & Low Stock */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8 luxury-surface p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-gold">
            Sales Trend (Last 14 Days)
          </h2>
          <SalesTrendChart data={salesTrendData} />
        </div>

        <div className="xl:col-span-4 luxury-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-amber-300 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Low Stock Alerts
            </h2>
            <Link
              href="/admin/inventory"
              className="text-xs text-gold hover:underline"
            >
              View All
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-soft-gray py-6">
              All active products are stocked above alert threshold.
            </p>
          ) : (
            <div className="space-y-2.5">
              {lowStockProducts.map((p) => (
                <Link
                  key={p.id}
                  href={`/admin/products/${p.id}`}
                  className="flex items-center justify-between rounded-md border border-charcoal-border bg-obsidian p-3 hover:border-gold/40"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-sm font-medium text-warm-white">
                      {p.name}
                    </p>
                    <p className="text-[11px] text-soft-gray font-mono">
                      {p.sku}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      p.stock === 0
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {p.stock} left
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders & Best Selling */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8 luxury-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-gold">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs text-gold hover:underline"
            >
              View All
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-soft-gray py-4">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-charcoal-border text-left text-xs uppercase tracking-wider text-soft-gray">
                    <th className="pb-2.5 pr-4">Order</th>
                    <th className="pb-2.5 pr-4">Customer</th>
                    <th className="pb-2.5 pr-4">Date</th>
                    <th className="pb-2.5 pr-4">Status</th>
                    <th className="pb-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-border/60">
                  {recentOrders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-3 pr-4">
                        <Link
                          href={`/admin/orders/${ord.id}`}
                          className="font-mono text-xs text-gold hover:underline"
                        >
                          {ord.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 pr-4">{ord.customerName}</td>
                      <td className="py-3 pr-4 text-soft-gray text-xs">
                        {formatDate(ord.createdAt)}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${ORDER_STATUS_COLORS[ord.status]}`}
                        >
                          {ORDER_STATUS_LABELS[ord.status]}
                        </span>
                      </td>
                      <td className="py-3 text-right font-medium">
                        {formatCurrency(ord.total, settings.currencySymbol)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="xl:col-span-4 luxury-surface p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-gold">
            Best-Selling Products
          </h2>
          {bestSellersAgg.length === 0 ? (
            <p className="text-sm text-soft-gray py-4">
              Sales rankings appear automatically once orders are placed.
            </p>
          ) : (
            <div className="space-y-3">
              {bestSellersAgg.map((item) => (
                <div
                  key={item.productSku}
                  className="flex items-center justify-between border-b border-charcoal-border/60 pb-2.5 text-sm"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-medium">{item.productName}</p>
                    <p className="text-[11px] text-soft-gray">
                      {item._sum.quantity ?? 0} units sold
                    </p>
                  </div>
                  <span className="text-gold font-semibold shrink-0">
                    {formatCurrency(
                      item._sum.totalPrice ?? 0,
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
