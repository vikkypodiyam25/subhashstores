"use client";

import Link from "next/link";
import {
  ArrowRight,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/money";
import { buildCartEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export default function CartPage() {
  const { items, subtotal, itemCount, loading, updateQuantity, removeItem } =
    useCart();

  if (loading) {
    return (
      <div className="container py-12 space-y-6">
        <Skeleton className="h-10 w-56" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-4">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container py-20">
        <div className="luxury-surface mx-auto max-w-lg p-12 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h1 className="font-serif text-3xl font-semibold text-warm-white">
            Your Cart is Empty
          </h1>
          <p className="text-sm text-soft-gray">
            Explore our Artificial Jewellery, Glass Bangles, Branded Cosmetics,
            Beauty Parlour Products, and Vardhman Wool collections.
          </p>
          <Button asChild size="lg">
            <Link href="/products">Start Shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  const hasOutOfStock = items.some((i) => !i.inStock);
  const whatsappUrl = buildWhatsAppUrl(
    buildCartEnquiryMessage({
      items: items.map((i) => ({
        name: i.productName,
        quantity: i.quantity,
        variantLabel: i.variantLabel,
        lineTotal: formatCurrency(i.lineTotal),
      })),
      total: formatCurrency(subtotal),
    })
  );

  return (
    <div className="container py-10 sm:py-14">
      <div className="mb-8 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Shopping Bag
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-warm-white">
          Your Cart ({itemCount} {itemCount === 1 ? "item" : "items"})
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="luxury-surface p-4 sm:p-5 flex gap-4 sm:gap-5"
            >
              <Link href={`/products/${item.slug}`} className="shrink-0">
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="h-24 w-24 sm:h-28 sm:w-28 rounded-md border border-charcoal-border object-cover"
                />
              </Link>

              <div className="flex flex-1 flex-col justify-between min-w-0 gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-serif text-base sm:text-lg font-medium text-warm-white hover:text-gold line-clamp-2"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-xs text-soft-gray mt-0.5">
                      SKU: {item.sku}
                      {item.variantLabel ? ` • ${item.variantLabel}` : ""}
                    </p>
                    {!item.inStock && (
                      <p className="text-xs text-rose-400 mt-1 font-medium">
                        Insufficient stock (Available: {item.stock})
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove item"
                    className="p-1.5 text-soft-gray hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center rounded-md border border-charcoal-border bg-obsidian">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-2 text-soft-gray hover:text-gold"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[36px] text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      className="p-2 text-soft-gray hover:text-gold disabled:opacity-40"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-semibold text-gold">
                      {formatCurrency(item.lineTotal)}
                    </p>
                    <p className="text-xs text-soft-gray">
                      {formatCurrency(item.unitPrice)} each
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4">
          <div className="luxury-surface p-6 space-y-5 sticky top-28 border-gold/30">
            <h2 className="font-serif text-xl font-semibold text-warm-white">
              Order Summary
            </h2>

            <div className="space-y-2.5 text-sm border-y border-charcoal-border py-4">
              <div className="flex justify-between">
                <span className="text-soft-gray">Subtotal</span>
                <span className="font-medium text-warm-white">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-soft-gray">
                <span>Delivery &amp; Tax</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="flex justify-between text-xs text-soft-gray">
                <span>Coupons</span>
                <span>Apply at checkout</span>
              </div>
            </div>

            <div className="flex justify-between text-base font-semibold">
              <span>Estimated Subtotal</span>
              <span className="text-gold">{formatCurrency(subtotal)}</span>
            </div>

            <div className="space-y-2.5">
              <Button
                asChild
                size="lg"
                className="w-full"
                disabled={hasOutOfStock}
              >
                <Link href="/checkout">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="whatsapp" className="w-full">
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4" />
                  Enquire Cart on WhatsApp
                </a>
              </Button>
              <Button asChild variant="ghost" size="sm" className="w-full">
                <Link href="/products">Continue Shopping</Link>
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
