import { getStoreSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function ReturnPolicyPage() {
  const settings = await getStoreSettings();
  return (
    <div className="container max-w-3xl py-12 sm:py-16 space-y-6">
      <div className="space-y-2 border-b border-charcoal-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Store Policy
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-warm-white">
          Return &amp; Cancellation Policy
        </h1>
      </div>
      <div className="luxury-surface p-8 text-sm sm:text-base leading-relaxed text-soft-gray whitespace-pre-line">
        {settings.returnPolicy?.trim() ||
          `Customers may request cancellation online while an order is in Pending or Confirmed status.\n\nFor returns, exchanges, or damaged item concerns, please contact ${settings.displayName} directly on WhatsApp (+91 ${settings.phone}) or email ${settings.email} with your Order Number.\n\nThis policy can be customized anytime from Admin → Store Settings.`}
      </div>
    </div>
  );
}
