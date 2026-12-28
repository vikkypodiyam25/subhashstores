import Link from "next/link";
import { MapPin, MessageCircle, Store } from "lucide-react";
import { getStoreSettings } from "@/lib/settings";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About Us",
};

export default async function AboutPage() {
  const settings = await getStoreSettings();
  const whatsappUrl = buildWhatsAppUrl(
    buildGeneralEnquiryMessage(settings.displayName),
    settings.whatsappNumber
  );

  return (
    <div className="container py-12 sm:py-16 max-w-4xl space-y-10">
      <div className="text-center space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Our Story
        </p>
        <h1 className="font-serif text-4xl font-semibold text-warm-white">
          {settings.displayName}
        </h1>
        <p className="text-gold italic">&ldquo;{settings.tagline}&rdquo;</p>
      </div>

      <div className="luxury-surface p-8 space-y-5 text-soft-gray leading-relaxed">
        {settings.aboutContent ? (
          <p className="whitespace-pre-line">{settings.aboutContent}</p>
        ) : (
          <>
            <p>
              Welcome to <strong className="text-warm-white">{settings.displayName}</strong>,
              led by proprietor <strong className="text-warm-white">{settings.ownerName}</strong>{" "}
              at {settings.addressLine1}, {settings.city}, District{" "}
              {settings.district}, {settings.state} - {settings.pincode}.
            </p>
            <p>
              Guided by our promise —{" "}
              <strong className="text-champagne">{settings.tagline}</strong> — we
              offer Artificial Jewellery, Glass Bangles, Branded Cosmetics,
              Beauty Parlour Products, and Vardhman Wool for everyday needs,
              festive occasions, and professional salon care.
            </p>
          </>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="luxury-surface p-6 space-y-2">
          <div className="flex items-center gap-2 text-gold font-semibold text-sm">
            <MapPin className="h-4 w-4" /> Store Location
          </div>
          <p className="text-sm text-soft-gray">
            {settings.addressLine1}
            {settings.addressLine2 ? `, ${settings.addressLine2}` : ""},{" "}
            {settings.state}, {settings.country} - {settings.pincode}
          </p>
        </div>

        <div className="luxury-surface p-6 space-y-2">
          <div className="flex items-center gap-2 text-gold font-semibold text-sm">
            <Store className="h-4 w-4" /> Connect With Us
          </div>
          <p className="text-sm text-soft-gray">
            Mobile / WhatsApp: +91 {settings.phone.replace(/\D/g, "").slice(-10)}
            <br />
            Email: {settings.email}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/products">Explore Products</Link>
        </Button>
        <Button asChild variant="whatsapp">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="h-4 w-4" />
            Chat on WhatsApp
          </a>
        </Button>
      </div>
    </div>
  );
}
