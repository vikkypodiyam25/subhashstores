"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  moveWishlistToCartAction,
  toggleWishlistAction,
} from "@/actions/wishlist";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/money";

interface WishlistItemDTO {
  productId: string;
  name: string;
  slug: string;
  sku: string;
  categoryName: string;
  regularPrice: number;
  salePrice: number | null;
  stock: number;
  imageUrl: string;
}

export function WishlistClientGrid({
  items,
  currencySymbol,
}: {
  items: WishlistItemDTO[];
  currencySymbol: string;
}) {
  const router = useRouter();
  const { refreshCart } = useCart();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleMove(productId: string) {
    setBusyId(productId);
    try {
      const res = await moveWishlistToCartAction(productId);
      if (res.success) {
        await refreshCart();
        toast.success("Moved to cart");
        router.refresh();
      } else {
        toast.error(res.error || "Could not move item.");
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemove(productId: string) {
    setBusyId(productId);
    try {
      await toggleWishlistAction(productId);
      await refreshCart();
      toast.success("Removed from wishlist");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.productId}
          className="luxury-surface overflow-hidden flex flex-col"
        >
          <Link href={`/products/${item.slug}`} className="aspect-square block bg-obsidian">
            <img
              src={item.imageUrl}
              alt={item.name}
              className="h-full w-full object-cover"
            />
          </Link>
          <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
            <div className="flex-1">
              <p className="text-[11px] uppercase tracking-wider text-gold">
                {item.categoryName}
              </p>
              <Link
                href={`/products/${item.slug}`}
                className="font-serif text-base font-medium text-warm-white hover:text-gold line-clamp-2"
              >
                {item.name}
              </Link>
              <p className="mt-1.5 text-base font-semibold text-gold">
                {formatCurrency(
                  item.salePrice ?? item.regularPrice,
                  currencySymbol
                )}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                className="flex-1"
                disabled={item.stock <= 0 || busyId === item.productId}
                onClick={() => handleMove(item.productId)}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                {item.stock <= 0 ? "Out of Stock" : "Move to Cart"}
              </Button>
              <Button
                size="iconSm"
                variant="outline"
                disabled={busyId === item.productId}
                onClick={() => handleRemove(item.productId)}
                aria-label="Remove from wishlist"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
