import { getStoreSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function ShippingPolicyPage() {
  const settings = await getStoreSettings();
  return (
    <div className="container max-w-3xl py-12 sm:py-16 space-y-6">
      <div className="space-y-2 border-b border-charcoal-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Store Policy
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-warm-white">
          Shipping &amp; Store Pickup Policy
        </h1>
      </div>
      <div className="luxury-surface p-8 text-sm sm:text-base leading-relaxed text-soft-gray whitespace-pre-line">
        {settings.shippingPolicy?.trim() ||
          `Delivery availability, charges, service areas, and store pickup options are configured by ${settings.displayName} in Store Settings and displayed at checkout.\n\nStore Pickup Location: ${settings.addressLine1}, ${settings.city}, ${settings.state} - ${settings.pincode}.\n\nPlease contact us on WhatsApp (+91 ${settings.phone}) for current delivery timelines in your area.`}
      </div>
    </div>
  );
}
