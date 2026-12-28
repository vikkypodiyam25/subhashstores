import Link from "next/link";
import { CheckCircle2, MessageCircle, Package } from "lucide-react";
import { getStoreSettings } from "@/lib/settings";
import { buildOrderWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const orderNumber = typeof sp.order === "string" ? sp.order : "";
  const orderId = typeof sp.id === "string" ? sp.id : "";
  const settings = await getStoreSettings();

  const whatsappUrl = buildWhatsAppUrl(
    buildOrderWhatsAppMessage({
      storeName: settings.displayName,
      orderNumber: orderNumber || "N/A",
    }),
    settings.whatsappNumber
  );

  return (
    <div className="container py-20">
      <div className="luxury-surface mx-auto max-w-xl p-10 text-center space-y-6 border-gold/40">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Thank You for Shopping With Us
          </p>
          <h1 className="font-serif text-3xl font-semibold text-warm-white">
            Order Placed Successfully
          </h1>
          {orderNumber && (
            <p className="text-base text-soft-gray">
              Order Reference:{" "}
              <span className="font-mono font-bold text-gold">
                {orderNumber}
              </span>
            </p>
          )}
        </div>

        <p className="text-sm text-soft-gray leading-relaxed">
          We have received your order. Our team at {settings.displayName} will
          confirm availability and fulfillment details shortly.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          {orderId && (
            <Button asChild>
              <Link href={`/account/orders/${orderId}`}>
                <Package className="h-4 w-4" />
                View Order Details
              </Link>
            </Button>
          )}
          <Button asChild variant="whatsapp">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" />
              Message Store on WhatsApp
            </a>
          </Button>
        </div>

        <Button asChild variant="ghost" size="sm">
          <Link href="/products">Continue Shopping</Link>
        </Button>
      </div>
    </div>
  );
}
