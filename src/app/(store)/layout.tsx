import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-guards";
import { getStoreSettings } from "@/lib/settings";
import { CartProvider } from "@/components/cart/CartProvider";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { FloatingWhatsApp } from "@/components/common/FloatingWhatsApp";

export const dynamic = "force-dynamic";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, user, categories] = await Promise.all([
    getStoreSettings(),
    getCurrentUser(),
    prisma.category
      .findMany({
        where: { isActive: true, parentId: null },
        select: { id: true, name: true, slug: true },
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
        take: 10,
      })
      .catch(() => []),
  ]);

  return (
    <CartProvider initialAuthenticated={!!user}>
      <div className="flex min-h-screen flex-col bg-luxury-black text-warm-white">
        <StoreHeader
          settings={settings}
          categories={categories}
          userName={user?.name ?? null}
        />
        <main className="flex-1">{children}</main>
        <StoreFooter settings={settings} categories={categories} />
        <FloatingWhatsApp
          whatsappNumber={settings.whatsappNumber}
          storeName={settings.displayName}
        />
      </div>
    </CartProvider>
  );
}
