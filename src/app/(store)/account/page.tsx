import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart, MapPin, Package } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { formatCurrency, toNumber } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from "@/lib/rbac";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/products/ProductCard";

export const dynamic = "force-dynamic";

export default async function AccountOverviewPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [settings, ordersCount, wishlistCount, addressesCount, recentOrders, recentlyViewed] =
    await Promise.all([
      getStoreSettings(),
      prisma.order.count({ where: { userId: user.id } }),
      prisma.wishlistItem.count({ where: { wishlist: { userId: user.id } } }),
      prisma.address.count({ where: { userId: user.id } }),
      prisma.order.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.recentlyViewed.findMany({
        where: { userId: user.id },
        include: {
          product: {
            include: {
              category: { select: { name: true, slug: true } },
              images: {
                orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
                take: 1,
              },
              variants: { where: { isActive: true }, select: { id: true } },
            },
          },
        },
        orderBy: { viewedAt: "desc" },
        take: 4,
      }),
    ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-warm-white">
          Welcome, {user.name.split(" ")[0]}
        </h1>
        <p className="text-sm text-soft-gray mt-1">
          Manage your orders, addresses, wishlist, and profile details.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/account/orders" className="luxury-surface p-5 hover:border-gold/50 transition-colors">
          <Package className="h-5 w-5 text-gold mb-2" />
          <p className="text-2xl font-bold text-warm-white">{ordersCount}</p>
          <p className="text-xs text-soft-gray">Total Orders</p>
        </Link>
        <Link href="/wishlist" className="luxury-surface p-5 hover:border-gold/50 transition-colors">
          <Heart className="h-5 w-5 text-gold mb-2" />
          <p className="text-2xl font-bold text-warm-white">{wishlistCount}</p>
          <p className="text-xs text-soft-gray">Saved Wishlist Items</p>
        </Link>
        <Link href="/account/addresses" className="luxury-surface p-5 hover:border-gold/50 transition-colors">
          <MapPin className="h-5 w-5 text-gold mb-2" />
          <p className="text-2xl font-bold text-warm-white">{addressesCount}</p>
          <p className="text-xs text-soft-gray">Saved Addresses</p>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="luxury-surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold">Recent Orders</h2>
          <Button asChild variant="link" size="sm">
            <Link href="/account/orders">View All →</Link>
          </Button>
        </div>

        {recentOrders.length === 0 ? (
          <p className="text-sm text-soft-gray py-4">
            You have not placed any orders yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-charcoal-border text-left text-xs uppercase tracking-wider text-soft-gray">
                  <th className="pb-2.5 pr-4">Order</th>
                  <th className="pb-2.5 pr-4">Date</th>
                  <th className="pb-2.5 pr-4">Status</th>
                  <th className="pb-2.5 pr-4 text-right">Total</th>
                  <th className="pb-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-border/60">
                {recentOrders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="py-3 pr-4 font-mono text-xs text-gold">
                      {ord.orderNumber}
                    </td>
                    <td className="py-3 pr-4 text-soft-gray">
                      {formatDate(ord.createdAt)}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${ORDER_STATUS_COLORS[ord.status]}`}
                      >
                        {ORDER_STATUS_LABELS[ord.status]}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-right font-medium">
                      {formatCurrency(ord.total, settings.currencySymbol)}
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/account/orders/${ord.id}`}
                        className="text-xs text-gold hover:underline"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-serif text-xl font-semibold">
            Recently Viewed Products
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyViewed
              .filter((r) => r.product.isActive)
              .map((r) => (
                <ProductCard
                  key={r.id}
                  currencySymbol={settings.currencySymbol}
                  product={{
                    id: r.product.id,
                    name: r.product.name,
                    slug: r.product.slug,
                    sku: r.product.sku,
                    shortDescription: r.product.shortDescription,
                    regularPrice: toNumber(r.product.regularPrice),
                    salePrice: r.product.salePrice
                      ? toNumber(r.product.salePrice)
                      : null,
                    stock: r.product.stock,
                    categoryName: r.product.category.name,
                    categorySlug: r.product.category.slug,
                    imageUrl:
                      r.product.images[0]?.url ||
                      "/images/categories/new-arrivals.jpg",
                    isDemoData: r.product.isDemoData,
                    hasVariants: r.product.variants.length > 0,
                  }}
                />
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
