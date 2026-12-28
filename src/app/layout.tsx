import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { getStoreSettings } from "@/lib/settings";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#0C1713",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.seoTitle,
      template: `%s | ${settings.displayName}`,
    },
    description: settings.seoDescription,
    keywords: [
      "New Subhash General Stores",
      "Jagdalpur",
      "Bastar",
      "Chhattisgarh",
      "Artificial Jewellery",
      "Glass Bangles",
      "Branded Cosmetics",
      "Beauty Parlour Products",
      "Vardhman Wool",
    ],
    authors: [{ name: settings.developedBy }],
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: settings.displayName,
      title: settings.seoTitle,
      description: settings.seoDescription,
      images: settings.ogImageUrl ? [{ url: settings.ogImageUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seoTitle,
      description: settings.seoDescription,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-luxury-black text-warm-white">
        {children}
        <Toaster
          position="bottom-right"
          theme="dark"
          toastOptions={{
            style: {
              background: "#14221D",
              border: "1px solid #2A4035",
              color: "#F3F2E9",
            },
          }}
        />
      </body>
    </html>
  );
}
