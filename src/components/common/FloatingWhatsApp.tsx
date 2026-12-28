"use client";

import { MessageCircle } from "lucide-react";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface FloatingWhatsAppProps {
  whatsappNumber: string;
  storeName: string;
}

export function FloatingWhatsApp({
  whatsappNumber,
  storeName,
}: FloatingWhatsAppProps) {
  const href = buildWhatsAppUrl(
    buildGeneralEnquiryMessage(storeName),
    whatsappNumber
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with ${storeName} on WhatsApp`}
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full border border-[#2AA45F]/60 bg-[#1F8A4D] px-4 py-3 text-sm font-medium text-white shadow-xl transition-transform duration-200 hover:scale-105 hover:bg-[#19723F]"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
