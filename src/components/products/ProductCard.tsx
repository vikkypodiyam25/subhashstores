"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  calculateDiscountPercent,
  formatCurrency,
  getEffectivePricePaise,
} from "@/lib/money";
import { cn } from "@/lib/utils";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription?: string | null;
  regularPrice: number;
  salePrice: number | null;
  stock: number;
  categoryName: string;
  categorySlug: string;
  imageUrl: string;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isDemoData?: boolean;
  hasVariants?: boolean;
}

interface ProductCardProps {
  product: ProductCardData;
  currencySymbol?: string;
}

export function ProductCard({
  product,
  currencySymbol = "₹",
}: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const [quickOpen, setQuickOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const discount = calculateDiscountPercent(
    product.regularPrice,
    product.salePrice
  );
  const effectivePrice =
    getEffectivePricePaise(product.regularPrice, product.salePrice) / 100;
  const outOfStock = product.stock <= 0;

  async function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    setAdding(true);
    try {
      await addToCart({
        productId: product.id,
        quantity: 1,
        snapshot: {
          productName: product.name,
          slug: product.slug,
          sku: product.sku,
          variantLabel: null,
          imageUrl: product.imageUrl,
          regularPrice: product.regularPrice,
          salePrice: product.salePrice,
          unitPrice: effectivePrice,
          stock: product.stock,
        },
      });
    } finally {
      setAdding(false);
    }
  }

  return (
    <>
      <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-charcoal-border bg-gradient-to-b from-charcoal to-obsidian transition-all duration-300 hover:-translate-y-1 hover:border-gold/55 hover:shadow-luxury-card">
        {/* Image Frame */}
        <Link
          href={`/products/${product.slug}`}
          className="relative aspect-square w-full overflow-hidden bg-obsidian"
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* Subtle gradient vignette */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/65 via-transparent to-transparent" />

          {/* Badges */}
          <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
            {discount > 0 && (
              <Badge variant="solid" className="text-[11px] px-2 py-0.5">
                {discount}% OFF
              </Badge>
            )}
            {product.isDemoData && (
              <Badge variant="warning" className="text-[10px] px-2 py-0.5">
                DEV DEMO
              </Badge>
            )}
            {outOfStock && (
              <Badge variant="danger" className="text-[10px] px-2 py-0.5">
                Out of Stock
              </Badge>
            )}
          </div>

          {/* Wishlist & Quick View Buttons */}
          <div className="absolute right-2.5 top-2.5 flex flex-col gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleWishlist(product.id);
              }}
              aria-label="Toggle wishlist"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition-colors",
                wishlisted
                  ? "border-gold bg-gold text-obsidian"
                  : "border-white/20 bg-black/60 text-warm-white hover:border-gold hover:text-gold"
              )}
            >
              <Heart className={cn("h-4 w-4", wishlisted && "fill-current")} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickOpen(true);
              }}
              aria-label="Quick view"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/60 text-warm-white backdrop-blur-sm transition-colors hover:border-gold hover:text-gold"
            >
              <Eye className="h-4 w-4" />
            </button>
          </div>
        </Link>

        {/* Details */}
        <div className="flex flex-1 flex-col p-3 sm:p-4">
          <Link
            href={`/categories/${product.categorySlug}`}
            className="mb-1 text-[10px] uppercase tracking-[0.1em] text-gold/85 hover:text-gold sm:text-[11px] sm:tracking-[0.14em]"
          >
            {product.categoryName}
          </Link>

          <Link href={`/products/${product.slug}`} className="mb-2 flex-1">
            <h3 className="line-clamp-2 font-serif text-sm font-medium text-warm-white transition-colors group-hover:text-champagne sm:text-base">
              {product.name}
            </h3>
          </Link>

          {/* Price & Stock */}
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-sm font-semibold text-gold sm:text-base">
                {formatCurrency(effectivePrice, currencySymbol)}
              </span>
              {discount > 0 && (
                <span className="text-xs text-soft-gray line-through">
                  {formatCurrency(product.regularPrice, currencySymbol)}
                </span>
              )}
            </div>
            <span
              className={cn(
                "text-[11px]",
                outOfStock
                  ? "text-rose-400"
                  : product.stock <= 5
                  ? "text-amber-300"
                  : "text-emerald-400"
              )}
            >
              {outOfStock
                ? "Out of stock"
                : product.stock <= 5
                ? `Only ${product.stock} left`
                : "In stock"}
            </span>
          </div>

          {product.hasVariants ? (
            <Button asChild variant="goldOutline" size="sm" className="w-full">
              <Link href={`/products/${product.slug}`}>Select Options</Link>
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              className="w-full"
              disabled={outOfStock || adding}
              onClick={handleAdd}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              {outOfStock ? "Out of Stock" : adding ? "Adding..." : "Add to Cart"}
            </Button>
          )}
        </div>
      </article>

      {/* Quick View Modal */}
      <Dialog open={quickOpen} onOpenChange={setQuickOpen}>
        <DialogContent className="max-w-xl">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="aspect-square overflow-hidden rounded-lg border border-charcoal-border bg-obsidian">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-between space-y-4">
              <div>
                <DialogHeader>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-gold">
                    {product.categoryName}
                  </p>
                  <DialogTitle>{product.name}</DialogTitle>
                  <DialogDescription>SKU: {product.sku}</DialogDescription>
                </DialogHeader>

                <div className="mt-4 flex items-baseline gap-2.5">
                  <span className="text-xl font-bold text-gold">
                    {formatCurrency(effectivePrice, currencySymbol)}
                  </span>
                  {discount > 0 && (
                    <span className="text-sm text-soft-gray line-through">
                      {formatCurrency(product.regularPrice, currencySymbol)}
                    </span>
                  )}
                </div>

                {product.shortDescription && (
                  <p className="mt-3 text-sm text-soft-gray leading-relaxed">
                    {product.shortDescription}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                {product.hasVariants ? (
                  <Button asChild onClick={() => setQuickOpen(false)}>
                    <Link href={`/products/${product.slug}`}>
                      Choose Variant &amp; Buy
                    </Link>
                  </Button>
                ) : (
                  <Button
                    disabled={outOfStock || adding}
                    onClick={handleAdd}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {outOfStock ? "Out of Stock" : "Add to Cart"}
                  </Button>
                )}
                <Button asChild variant="outline" onClick={() => setQuickOpen(false)}>
                  <Link href={`/products/${product.slug}`}>View Full Details</Link>
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
