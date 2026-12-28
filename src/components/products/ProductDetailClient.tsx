"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { recordRecentlyViewedAction } from "@/actions/orders";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  calculateDiscountPercent,
  formatCurrency,
  getEffectivePricePaise,
} from "@/lib/money";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

interface VariantDTO {
  id: string;
  sku: string;
  type: string;
  name: string;
  value: string;
  regularPrice: number | null;
  salePrice: number | null;
  stock: number;
  imageUrl: string | null;
}

interface ImageDTO {
  id: string;
  url: string;
  altText: string | null;
}

interface ProductDetailClientProps {
  product: {
    id: string;
    name: string;
    slug: string;
    sku: string;
    brand: string | null;
    shortDescription: string | null;
    description: string;
    regularPrice: number;
    salePrice: number | null;
    stock: number;
    categoryName: string;
    categorySlug: string;
    isDemoData: boolean;
    images: ImageDTO[];
    variants: VariantDTO[];
  };
  storeName: string;
  whatsappNumber: string;
  currencySymbol: string;
}

export function ProductDetailClient({
  product,
  storeName,
  whatsappNumber,
  currencySymbol,
}: ProductDetailClientProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useCart();

  const images =
    product.images.length > 0
      ? product.images
      : [
          {
            id: "fallback",
            url: "/images/categories/new-arrivals.jpg",
            altText: product.name,
          },
        ];

  const [activeImage, setActiveImage] = useState(images[0].url);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product.variants.length > 0 ? product.variants[0].id : null
  );
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? null;

  const regularPrice = selectedVariant?.regularPrice ?? product.regularPrice;
  const salePrice = selectedVariant?.salePrice ?? product.salePrice;
  const effectivePrice = getEffectivePricePaise(regularPrice, salePrice) / 100;
  const discount = calculateDiscountPercent(regularPrice, salePrice);
  const stock = selectedVariant ? selectedVariant.stock : product.stock;
  const outOfStock = stock <= 0;
  const wishlisted = isWishlisted(product.id);

  useEffect(() => {
    recordRecentlyViewedAction(product.id);
  }, [product.id]);

  useEffect(() => {
    if (selectedVariant?.imageUrl) {
      setActiveImage(selectedVariant.imageUrl);
    }
    setQuantity(1);
  }, [selectedVariant?.id, selectedVariant?.imageUrl]);

  async function handleAddToCart() {
    if (outOfStock) return;
    setAdding(true);
    try {
      await addToCart({
        productId: product.id,
        variantId: selectedVariant?.id ?? null,
        quantity,
        snapshot: {
          productName: product.name,
          slug: product.slug,
          sku: selectedVariant?.sku || product.sku,
          variantLabel: selectedVariant
            ? `${selectedVariant.name}: ${selectedVariant.value}`
            : null,
          imageUrl: activeImage,
          regularPrice,
          salePrice,
          unitPrice: effectivePrice,
          stock,
        },
      });
    } finally {
      setAdding(false);
    }
  }

  const productUrl =
    typeof window !== "undefined" ? window.location.href : undefined;

  const whatsappUrl = buildWhatsAppUrl(
    buildProductEnquiryMessage({
      storeName,
      productName: product.name,
      sku: selectedVariant?.sku || product.sku,
      variantLabel: selectedVariant
        ? `${selectedVariant.name}: ${selectedVariant.value}`
        : null,
      price: formatCurrency(effectivePrice, currencySymbol),
      productUrl,
    }),
    whatsappNumber
  );

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Gallery */}
      <div className="lg:col-span-6 space-y-4">
        <div className="relative aspect-square overflow-hidden rounded-xl border border-charcoal-border bg-obsidian">
          <img
            src={activeImage}
            alt={product.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            {discount > 0 && (
              <Badge variant="solid" className="text-xs px-2.5 py-1">
                {discount}% OFF
              </Badge>
            )}
            {product.isDemoData && (
              <Badge variant="warning">DEV DEMO ITEM</Badge>
            )}
          </div>
        </div>

        {images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {images.map((img) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveImage(img.url)}
                className={cn(
                  "h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-colors",
                  activeImage === img.url
                    ? "border-gold"
                    : "border-charcoal-border hover:border-gold/50"
                )}
              >
                <img
                  src={img.url}
                  alt={img.altText || product.name}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="lg:col-span-6 space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="uppercase tracking-[0.2em] text-gold font-semibold">
              {product.categoryName}
            </span>
            {product.brand && (
              <>
                <span className="text-charcoal-border">•</span>
                <span className="text-soft-gray">{product.brand}</span>
              </>
            )}
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-warm-white leading-tight">
            {product.name}
          </h1>

          <p className="text-xs text-soft-gray">
            SKU:{" "}
            <span className="text-warm-white font-mono">
              {selectedVariant?.sku || product.sku}
            </span>
          </p>
        </div>

        {/* Pricing */}
        <div className="flex flex-wrap items-baseline gap-3 border-y border-charcoal-border py-4">
          <span className="text-3xl font-bold text-gold">
            {formatCurrency(effectivePrice, currencySymbol)}
          </span>
          {discount > 0 && (
            <>
              <span className="text-lg text-soft-gray line-through">
                {formatCurrency(regularPrice, currencySymbol)}
              </span>
              <Badge variant="success">Save {discount}%</Badge>
            </>
          )}
          <div className="ml-auto">
            {outOfStock ? (
              <Badge variant="danger">Out of Stock</Badge>
            ) : stock <= 5 ? (
              <Badge variant="warning">Only {stock} left</Badge>
            ) : (
              <Badge variant="success" className="gap-1">
                <Check className="h-3 w-3" /> In Stock
              </Badge>
            )}
          </div>
        </div>

        {product.shortDescription && (
          <p className="text-sm sm:text-base text-soft-gray leading-relaxed">
            {product.shortDescription}
          </p>
        )}

        {/* Variants */}
        {product.variants.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
              {product.variants[0].name}:{" "}
              <span className="text-gold">{selectedVariant?.value}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const isSelected = variant.id === selectedVariantId;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={cn(
                      "rounded-md border px-4 py-2 text-sm transition-colors",
                      isSelected
                        ? "border-gold bg-gold/15 text-gold font-semibold"
                        : "border-charcoal-border bg-charcoal text-warm-white hover:border-gold/50",
                      variant.stock <= 0 && "opacity-50 line-through"
                    )}
                  >
                    {variant.value}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quantity & Buttons */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-soft-gray">
              Quantity
            </span>
            <div className="flex items-center rounded-md border border-charcoal-border bg-obsidian">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2.5 text-soft-gray hover:text-gold"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[44px] text-center text-sm font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, stock), q + 1))
                }
                disabled={outOfStock}
                className="p-2.5 text-soft-gray hover:text-gold disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              size="lg"
              className="flex-1"
              disabled={outOfStock || adding}
              onClick={handleAddToCart}
            >
              <ShoppingBag className="h-4 w-4" />
              {outOfStock ? "Out of Stock" : adding ? "Adding..." : "Add to Cart"}
            </Button>

            <Button
              size="lg"
              variant="goldOutline"
              onClick={() => toggleWishlist(product.id)}
            >
              <Heart className={cn("h-4 w-4", wishlisted && "fill-current")} />
              {wishlisted ? "Saved" : "Wishlist"}
            </Button>
          </div>

          <Button asChild size="lg" variant="whatsapp" className="w-full">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" />
              Enquire About This Product on WhatsApp
            </a>
          </Button>
        </div>

        {/* Description */}
        <div className="luxury-surface p-5 space-y-2">
          <h2 className="font-serif text-lg font-semibold text-gold">
            Product Description
          </h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-soft-gray">
            {product.description}
          </p>
        </div>
      </div>
    </div>
  );
}
