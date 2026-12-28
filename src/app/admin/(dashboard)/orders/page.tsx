import Link from "next/link";
import { Download } from "lucide-react";
import type { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { formatCurrency } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from "@/lib/rbac";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const ALL_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_DISPATCH",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const status = typeof sp.status === "string" ? sp.status : "ALL";

  const where: Prisma.OrderWhereInput = {};
  if (status !== "ALL" && ALL_STATUSES.includes(status as OrderStatus)) {
    where.status = status as OrderStatus;
  }
  if (q) {
    where.OR = [
      { orderNumber: { contains: q, mode: "insensitive" } },
      { customerName: { contains: q, mode: "insensitive" } },
      { customerPhone: { contains: q, mode: "insensitive" } },
      { customerEmail: { contains: q, mode: "insensitive" } },
    ];
  }

  const [settings, orders] = await Promise.all([
    getStoreSettings(),
    prisma.order.findMany({
      where,
      include: { items: { select: { quantity: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Fulfillment
          </p>
          <h1 className="font-serif text-3xl font-semibold">
            Orders ({orders.length})
          </h1>
        </div>
        <Button asChild variant="goldOutline" size="sm">
          <a
            href={`/api/admin/orders/export?status=${encodeURIComponent(status)}`}
          >
            <Download className="h-4 w-4" /> Export CSV
          </a>
        </Button>
      </div>

      <form className="flex flex-wrap gap-3">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search order #, customer name, phone..."
          className="h-10 flex-1 min-w-[220px] rounded-md border border-charcoal-border bg-obsidian px-3 text-sm text-warm-white focus:border-gold focus:outline-none"
        />
        <select
          name="status"
          defaultValue={status}
          className="h-10 rounded-md border border-charcoal-border bg-obsidian px-3 text-sm text-warm-white"
        >
          <option value="ALL">All Statuses</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <Button type="submit" size="sm">
          Filter
        </Button>
      </form>

      <div className="luxury-surface overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-charcoal-border text-left text-xs uppercase tracking-wider text-soft-gray">
              <th className="p-4">Order #</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Fulfillment</th>
              <th className="p-4">Date</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Total</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal-border/60">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-10 text-center text-soft-gray">
                  No orders found.
                </td>
              </tr>
            ) : (
              orders.map((ord) => (
                <tr key={ord.id} className="hover:bg-charcoal-light/40">
                  <td className="p-4 font-mono text-xs text-gold">
                    {ord.orderNumber}
                  </td>
                  <td className="p-4">
                    <p className="font-medium text-warm-white">
                      {ord.customerName}
                    </p>
                    <p className="text-xs text-soft-gray">{ord.customerPhone}</p>
                  </td>
                  <td className="p-4 text-xs text-soft-gray">
                    {ord.fulfillmentMethod === "PICKUP"
                      ? "Store Pickup"
                      : "Delivery"}
                    <span className="block">{ord.paymentMethod}</span>
                  </td>
                  <td className="p-4 text-xs text-soft-gray">
                    {formatDate(ord.createdAt, true)}
                  </td>
                  <td className="p-4">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${ORDER_STATUS_COLORS[ord.status]}`}
                    >
                      {ORDER_STATUS_LABELS[ord.status]}
                    </span>
                  </td>
                  <td className="p-4 text-right font-semibold text-gold">
                    {formatCurrency(ord.total, settings.currencySymbol)}
                  </td>
                  <td className="p-4 text-right">
                    <Button asChild size="sm" variant="goldOutline">
                      <Link href={`/admin/orders/${ord.id}`}>Manage</Link>
                    </Button>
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
