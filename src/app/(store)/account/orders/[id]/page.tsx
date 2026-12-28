import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import {
  canCustomerCancelOrder,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
} from "@/lib/rbac";
import { formatCurrency } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { buildOrderWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { CancelOrderButton } from "@/components/account/CancelOrderButton";

export const dynamic = "force-dynamic";

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [settings, order] = await Promise.all([
    getStoreSettings(),
    // Strict ownership enforcement: never expose another customer's order!
    prisma.order.findFirst({
      where: { id, userId: user.id },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: "desc" } },
      },
    }),
  ]);

  if (!order) notFound();

  const whatsappUrl = buildWhatsAppUrl(
    buildOrderWhatsAppMessage({
      storeName: settings.displayName,
      orderNumber: order.orderNumber,
      status: ORDER_STATUS_LABELS[order.status],
      total: formatCurrency(order.total, settings.currencySymbol),
    }),
    settings.whatsappNumber
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/account/orders"
            className="text-xs text-gold hover:underline"
          >
            ← Back to My Orders
          </Link>
          <h1 className="font-serif text-3xl font-semibold mt-1">
            Order{" "}
            <span className="font-mono text-gold">{order.orderNumber}</span>
          </h1>
          <p className="text-xs text-soft-gray mt-1">
            Placed on {formatDate(order.createdAt, true)}
          </p>
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${ORDER_STATUS_COLORS[order.status]}`}
        >
          {ORDER_STATUS_LABELS[order.status]}
        </span>
      </div>

      {/* Items */}
      <div className="luxury-surface p-6 space-y-4">
        <h2 className="font-serif text-lg font-semibold text-gold">
          Order Items
        </h2>
        <div className="divide-y divide-charcoal-border/60">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 py-3 text-sm">
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="h-14 w-14 rounded border border-charcoal-border object-cover shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-warm-white truncate">
                  {item.productName}
                </p>
                <p className="text-xs text-soft-gray">
                  SKU: {item.productSku}
                  {item.variantLabel ? ` • ${item.variantLabel}` : ""} • Qty:{" "}
                  {item.quantity}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-semibold text-gold">
                  {formatCurrency(item.totalPrice, settings.currencySymbol)}
                </p>
                <p className="text-xs text-soft-gray">
                  {formatCurrency(item.unitPrice, settings.currencySymbol)} each
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-charcoal-border pt-4 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-soft-gray">Subtotal</span>
            <span>{formatCurrency(order.subtotal, settings.currencySymbol)}</span>
          </div>
          {Number(order.discountAmount) > 0 && (
            <div className="flex justify-between text-emerald-400">
              <span>Discount ({order.couponCode})</span>
              <span>
                -{formatCurrency(order.discountAmount, settings.currencySymbol)}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-soft-gray">Delivery</span>
            <span>
              {formatCurrency(order.deliveryCharge, settings.currencySymbol)}
            </span>
          </div>
          {Number(order.taxAmount) > 0 && (
            <div className="flex justify-between">
              <span className="text-soft-gray">Tax</span>
              <span>
                {formatCurrency(order.taxAmount, settings.currencySymbol)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-base font-bold pt-2 border-t border-charcoal-border/60">
            <span>Total</span>
            <span className="text-gold">
              {formatCurrency(order.total, settings.currencySymbol)}
            </span>
          </div>
        </div>
      </div>

      {/* Status Timeline */}
      <div className="luxury-surface p-6 space-y-4">
        <h2 className="font-serif text-lg font-semibold text-gold">
          Order Status Timeline
        </h2>
        <div className="space-y-4 border-l-2 border-gold/30 pl-5 ml-2">
          {order.statusHistory.map((h) => (
            <div key={h.id} className="relative">
              <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-gold ring-4 ring-charcoal" />
              <p className="text-sm font-semibold text-warm-white">
                {ORDER_STATUS_LABELS[h.toStatus]}
              </p>
              <p className="text-xs text-soft-gray">
                {formatDate(h.createdAt, true)}
              </p>
              {h.note && <p className="text-xs text-champagne mt-0.5">{h.note}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 items-start">
        <Button asChild variant="whatsapp">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="h-4 w-4" />
            Contact Store About Order
          </a>
        </Button>

        {canCustomerCancelOrder(order.status) && (
          <CancelOrderButton orderId={order.id} />
        )}
      </div>
    </div>
  );
}
