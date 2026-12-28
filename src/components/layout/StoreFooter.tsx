import Link from "next/link";
import {
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { StoreSettingsDTO } from "@/lib/settings";

interface FooterCategory {
  id: string;
  name: string;
  slug: string;
}

interface StoreFooterProps {
  settings: StoreSettingsDTO;
  categories: FooterCategory[];
}

export function StoreFooter({ settings, categories }: StoreFooterProps) {
  const whatsappUrl = buildWhatsAppUrl(
    buildGeneralEnquiryMessage(settings.displayName),
    settings.whatsappNumber
  );
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-gold/20 bg-gradient-to-b from-charcoal to-obsidian text-soft-gray">
      <div className="container py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <BrandLogo
              displayName={settings.displayName}
              tagline={settings.tagline}
              logoUrl={settings.logoUrl}
              showTagline
            />
            <p className="text-sm leading-relaxed text-soft-gray">
              &ldquo;{settings.tagline}&rdquo; — Serving {settings.city},{" "}
              {settings.district} with Artificial Jewellery, Glass Bangles,
              Branded Cosmetics, Beauty Parlour Products, and Vardhman Wool.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal-border bg-charcoal text-champagne hover:border-gold hover:text-gold transition-colors"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal-border bg-charcoal text-[#52D187] hover:border-[#2AA45F] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Shop Categories */}
          <div className="space-y-3">
            <h4 className="font-serif text-base font-semibold text-gold">
              Shop Categories
            </h4>
            <ul className="space-y-2 text-sm">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="hover:text-champagne transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/products"
                  className="text-gold/90 hover:text-gold transition-colors"
                >
                  View All Products →
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links & Policies */}
          <div className="space-y-3">
            <h4 className="font-serif text-base font-semibold text-gold">
              Customer Care
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-champagne">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-champagne">
                  Contact Store
                </Link>
              </li>
              <li>
                <Link href="/account/orders" className="hover:text-champagne">
                  Track My Order
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-champagne">
                  Shipping &amp; Pickup Policy
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-champagne">
                  Return &amp; Cancellation Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-champagne">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-champagne">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-2 rounded-md border border-gold/50 px-3 py-2 font-medium text-gold transition-colors hover:border-gold hover:bg-gold/10"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-3">
            <h4 className="font-serif text-base font-semibold text-gold">
              Visit Our Store
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                <span>
                  {settings.addressLine1}
                  {settings.addressLine2 ? `, ${settings.addressLine2}` : ""},{" "}
                  {settings.state}, {settings.country} - {settings.pincode}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-gold shrink-0" />
                <a
                  href={`tel:+91${settings.phone.replace(/\D/g, "").slice(-10)}`}
                  className="hover:text-champagne"
                >
                  +91 {settings.phone.replace(/\D/g, "").slice(-10)}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-gold shrink-0" />
                <a
                  href={`mailto:${settings.email}`}
                  className="break-all hover:text-champagne"
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Instagram className="h-4 w-4 text-gold shrink-0" />
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-champagne"
                >
                  {settings.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="gold-divider my-10" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-soft-gray/80">
          <p>
            © {year} {settings.displayName}. All rights reserved. Proprietor:{" "}
            {settings.ownerName}.
          </p>
          <p>
            Designed &amp; Developed by{" "}
            <span className="font-semibold text-gold">
              {settings.developedBy}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
