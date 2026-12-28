import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import {
  getAllowedOrderTransitions,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
} from "@/lib/rbac";
import { formatCurrency } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { buildOrderWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { OrderStatusUpdater } from "@/components/admin/OrderStatusUpdater";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [settings, order] = await Promise.all([
    getStoreSettings(),
    prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        statusHistory: {
          include: { changedBy: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
  ]);

  if (!order) notFound();

  const allowedNext = getAllowedOrderTransitions(
    order.status,
    order.fulfillmentMethod
  );

  const customerWhatsAppUrl = buildWhatsAppUrl(
    buildOrderWhatsAppMessage({
      storeName: settings.displayName,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      status: ORDER_STATUS_LABELS[order.status],
      total: formatCurrency(order.total, settings.currencySymbol),
      fromAdmin: true,
    }),
    order.customerPhone
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="text-xs text-gold hover:underline"
          >
            ← Back to Orders
          </Link>
          <h1 className="font-serif text-3xl font-semibold mt-1">
            Order{" "}
            <span className="font-mono text-gold">{order.orderNumber}</span>
          </h1>
          <p className="text-xs text-soft-gray mt-1">
            {formatDate(order.createdAt, true)} • {order.fulfillmentMethod} •{" "}
            {order.paymentMethod}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${ORDER_STATUS_COLORS[order.status]}`}
          >
            {ORDER_STATUS_LABELS[order.status]}
          </span>
          <Button asChild variant="whatsapp" size="sm">
            <a
              href={customerWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Customer
            </a>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8 space-y-6">
          <div className="luxury-surface p-6 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-gold">
              Purchased Items
            </h2>
            <div className="divide-y divide-charcoal-border/60">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-warm-white">
                      {item.productName}
                    </p>
                    <p className="text-xs text-soft-gray">
                      SKU: {item.productSku}
                      {item.variantLabel ? ` • ${item.variantLabel}` : ""} • Qty:{" "}
                      {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold text-gold">
                    {formatCurrency(item.totalPrice, settings.currencySymbol)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-charcoal-border pt-4 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-soft-gray">Subtotal</span>
                <span>
                  {formatCurrency(order.subtotal, settings.currencySymbol)}
                </span>
              </div>
              {Number(order.discountAmount) > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount ({order.couponCode})</span>
                  <span>
                    -
                    {formatCurrency(
                      order.discountAmount,
                      settings.currencySymbol
                    )}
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

          <div className="luxury-surface p-6 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-gold">
              Order Status History
            </h2>
            <div className="space-y-4 border-l-2 border-gold/30 pl-5 ml-2">
              {order.statusHistory.map((h) => (
                <div key={h.id} className="relative text-sm">
                  <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-gold ring-4 ring-charcoal" />
                  <p className="font-semibold">
                    {ORDER_STATUS_LABELS[h.toStatus]}
                  </p>
                  <p className="text-xs text-soft-gray">
                    {formatDate(h.createdAt, true)}
                    {h.changedBy ? ` • by ${h.changedBy.name}` : ""}
                  </p>
                  {h.note && (
                    <p className="text-xs text-champagne mt-0.5">{h.note}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="xl:col-span-4 space-y-6">
          <div className="luxury-surface p-6 space-y-2 text-sm">
            <h2 className="font-serif text-lg font-semibold text-gold">
              Customer Details
            </h2>
            <p className="font-medium text-warm-white">{order.customerName}</p>
            <p className="text-soft-gray">{order.customerPhone}</p>
            <p className="text-soft-gray break-all">{order.customerEmail}</p>
            {order.fulfillmentMethod === "DELIVERY" && (
              <p className="text-soft-gray pt-2 border-t border-charcoal-border/60">
                {order.shippingAddress}
                <br />
                {order.shippingCity}, {order.shippingState} -{" "}
                {order.shippingPincode}
              </p>
            )}
            {order.notes && (
              <p className="text-xs text-champagne pt-2 border-t border-charcoal-border/60">
                Notes: {order.notes}
              </p>
            )}
          </div>

          <OrderStatusUpdater
            orderId={order.id}
            currentStatus={order.status}
            currentPaymentStatus={order.paymentStatus}
            allowedNextStatuses={allowedNext}
          />
        </div>
      </div>
    </div>
  );
}
