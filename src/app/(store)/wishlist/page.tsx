import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { toNumber } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { WishlistClientGrid } from "@/components/products/WishlistClientGrid";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Wishlist",
};

export default async function WishlistPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=/wishlist");
  }

  const [settings, wishlist] = await Promise.all([
    getStoreSettings(),
    prisma.wishlist.findUnique({
      where: { userId: user.id },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: { select: { name: true, slug: true } },
                images: {
                  orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
                  take: 1,
                },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
  ]);

  const items =
    wishlist?.items
      .filter((i) => i.product.isActive)
      .map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        slug: i.product.slug,
        sku: i.product.sku,
        categoryName: i.product.category.name,
        regularPrice: toNumber(i.product.regularPrice),
        salePrice: i.product.salePrice ? toNumber(i.product.salePrice) : null,
        stock: i.product.stock,
        imageUrl: i.product.images[0]?.url || "/images/categories/new-arrivals.jpg",
      })) ?? [];

  return (
    <div className="container py-10 sm:py-14">
      <div className="mb-8 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Saved Items
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-warm-white">
          My Wishlist ({items.length})
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="luxury-surface mx-auto max-w-lg p-12 text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
            <Heart className="h-6 w-6" />
          </div>
          <h2 className="font-serif text-2xl font-semibold">
            Your wishlist is empty
          </h2>
          <p className="text-sm text-soft-gray">
            Save your favourite jewellery, bangles, and cosmetics to view them
            here anytime.
          </p>
          <Button asChild>
            <Link href="/products">Explore Products</Link>
          </Button>
        </div>
      ) : (
        <WishlistClientGrid
          items={items}
          currencySymbol={settings.currencySymbol}
        />
      )}
    </div>
  );
}
