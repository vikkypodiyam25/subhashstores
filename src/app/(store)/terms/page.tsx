import { getStoreSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const settings = await getStoreSettings();
  return (
    <div className="container max-w-3xl py-12 sm:py-16 space-y-6">
      <div className="space-y-2 border-b border-charcoal-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Store Policy
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-warm-white">
          Terms &amp; Conditions
        </h1>
      </div>
      <div className="luxury-surface p-8 text-sm sm:text-base leading-relaxed text-soft-gray whitespace-pre-line">
        {settings.termsConditions?.trim() ||
          `By placing an order with ${settings.displayName}, you agree to provide accurate contact and fulfillment information.\n\nProduct availability and final pricing are confirmed on the server when an order is placed. Store administration may update or cancel orders if an item is unavailable.\n\nStore management can edit these terms from Admin → Store Settings.`}
      </div>
    </div>
  );
}
