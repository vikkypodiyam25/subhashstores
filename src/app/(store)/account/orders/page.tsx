import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { formatCurrency } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from "@/lib/rbac";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function CustomerOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [settings, orders] = await Promise.all([
    getStoreSettings(),
    prisma.order.findMany({
      where: { userId: user.id },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold">My Orders</h1>
        <p className="text-sm text-soft-gray mt-1">
          View order history and track fulfillment progress.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="luxury-surface p-10 text-center space-y-4">
          <p className="text-soft-gray">No orders found yet.</p>
          <Button asChild>
            <Link href="/products">Explore Products</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="luxury-surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-charcoal-border pb-3">
                <div>
                  <p className="font-mono text-sm font-bold text-gold">
                    {order.orderNumber}
                  </p>
                  <p className="text-xs text-soft-gray">
                    Placed on {formatDate(order.createdAt, true)} •{" "}
                    {order.fulfillmentMethod === "PICKUP"
                      ? "Store Pickup"
                      : "Delivery"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${ORDER_STATUS_COLORS[order.status]}`}
                  >
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                  <span className="font-semibold text-warm-white">
                    {formatCurrency(order.total, settings.currencySymbol)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-soft-gray">
                <p>
                  {order.items.reduce((s, i) => s + i.quantity, 0)} item(s) —{" "}
                  {order.items.map((i) => i.productName).join(", ")}
                </p>
                <Button asChild variant="goldOutline" size="sm">
                  <Link href={`/account/orders/${order.id}`}>
                    Track / View Order
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
