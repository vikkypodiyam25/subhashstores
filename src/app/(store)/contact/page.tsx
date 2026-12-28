import { Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getStoreSettings } from "@/lib/settings";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { ContactFormClient } from "@/components/common/ContactFormClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Us",
};

export default async function ContactPage() {
  const settings = await getStoreSettings();
  const whatsappUrl = buildWhatsAppUrl(
    buildGeneralEnquiryMessage(settings.displayName),
    settings.whatsappNumber
  );

  return (
    <div className="container py-12 sm:py-16 space-y-10">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Get In Touch
        </p>
        <h1 className="font-serif text-4xl font-semibold text-warm-white">
          Contact {settings.displayName}
        </h1>
        <p className="text-sm text-soft-gray">
          Have a question about Artificial Jewellery, Glass Bangles, Cosmetics,
          Beauty Parlour Products, or Vardhman Wool? Reach out anytime.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-5">
          <div className="luxury-surface p-6 space-y-5 border-gold/25">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-gold shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-warm-white">Store Address</p>
                <p className="text-soft-gray mt-1">
                  {settings.addressLine1}
                  {settings.addressLine2 ? (
                    <>
                      <br />
                      {settings.addressLine2}
                    </>
                  ) : null}
                  <br />
                  {settings.state}, {settings.country} - {settings.pincode}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-gold shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-warm-white">
                  Phone &amp; WhatsApp
                </p>
                <p className="text-soft-gray mt-1">
                  +91 {settings.phone.replace(/\D/g, "").slice(-10)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-gold shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-warm-white">Email</p>
                <p className="text-soft-gray mt-1 break-all">{settings.email}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Instagram className="h-5 w-5 text-gold shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-warm-white">Instagram</p>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold hover:underline mt-1 block"
                >
                  {settings.instagramHandle}
                </a>
              </div>
            </div>

            <Button asChild variant="whatsapp" className="w-full" size="lg">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />
                Chat Directly on WhatsApp
              </a>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactFormClient />
        </div>
      </div>
    </div>
  );
}
