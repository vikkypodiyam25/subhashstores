"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  MapPin,
  Store,
  Tag,
  Truck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/CartProvider";
import { placeOrderAction, previewCouponAction } from "@/actions/checkout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { calculateOrderTotals, formatCurrency, toPaise } from "@/lib/money";
import type { StoreSettingsDTO } from "@/lib/settings";
import { cn } from "@/lib/utils";

interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

interface CheckoutClientProps {
  settings: StoreSettingsDTO;
  user: { name: string; email: string; phone: string | null } | null;
  addresses: SavedAddress[];
}

export function CheckoutClient({
  settings,
  user,
  addresses,
}: CheckoutClientProps) {
  const router = useRouter();
  const { items, loading, authenticated, clearLocalAfterCheckout } = useCart();

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
  const initialFulfillment = settings.deliveryEnabled ? "DELIVERY" : "PICKUP";
  const initialPayment = settings.codEnabled
    ? "COD"
    : settings.payAtStoreEnabled
    ? "PAY_AT_STORE"
    : "UPI_MANUAL";

  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `ord-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const [customerName, setCustomerName] = useState(
    defaultAddr?.fullName || user?.name || ""
  );
  const [customerPhone, setCustomerPhone] = useState(
    defaultAddr?.phone || user?.phone || ""
  );
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [fulfillmentMethod, setFulfillmentMethod] = useState<
    "DELIVERY" | "PICKUP"
  >(initialFulfillment);
  const [paymentMethod, setPaymentMethod] = useState<
    "COD" | "PAY_AT_STORE" | "UPI_MANUAL"
  >(initialPayment);
  const [shippingAddress, setShippingAddress] = useState(
    defaultAddr
      ? [defaultAddr.line1, defaultAddr.line2].filter(Boolean).join(", ")
      : ""
  );
  const [shippingCity, setShippingCity] = useState(
    defaultAddr?.city || settings.city
  );
  const [shippingState, setShippingState] = useState(
    defaultAddr?.state || settings.state
  );
  const [shippingPincode, setShippingPincode] = useState(
    defaultAddr?.pincode || ""
  );
  const [notes, setNotes] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountPaise: number;
  } | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const totals = useMemo(
    () =>
      calculateOrderTotals({
        items: items.map((i) => ({
          regularPrice: i.regularPrice,
          salePrice: i.salePrice,
          quantity: i.quantity,
        })),
        couponDiscountPaise: appliedCoupon?.discountPaise ?? 0,
        deliveryCharge: settings.deliveryCharge,
        freeDeliveryThreshold: settings.freeDeliveryThreshold,
        fulfillmentMethod,
        taxEnabled: settings.taxEnabled,
        taxRate: settings.taxRate,
      }),
    [items, appliedCoupon, settings, fulfillmentMethod]
  );

  function selectSavedAddress(addr: SavedAddress) {
    setCustomerName(addr.fullName);
    setCustomerPhone(addr.phone);
    setShippingAddress([addr.line1, addr.line2].filter(Boolean).join(", "));
    setShippingCity(addr.city);
    setShippingState(addr.state);
    setShippingPincode(addr.pincode);
    setFulfillmentMethod("DELIVERY");
  }

  async function handleApplyCoupon() {
    if (!couponInput.trim()) return;
    setCouponBusy(true);
    try {
      const subtotalRupees = totals.subtotalPaise / 100;
      const res = await previewCouponAction(couponInput, subtotalRupees);
      if (res.valid && res.code) {
        setAppliedCoupon({
          code: res.code,
          discountPaise: res.discountPaise ?? toPaise(res.discountAmount),
        });
        toast.success(`Coupon ${res.code} applied!`);
      } else {
        setAppliedCoupon(null);
        toast.error(res.error || "Invalid coupon code");
      }
    } finally {
      setCouponBusy(false);
    }
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || items.length === 0) return;

    setSubmitting(true);
    try {
      const res = await placeOrderAction({
        formData: {
          customerName,
          customerPhone,
          customerEmail,
          fulfillmentMethod,
          paymentMethod,
          shippingAddress,
          shippingCity,
          shippingState,
          shippingPincode,
          notes,
          couponCode: appliedCoupon?.code || "",
          idempotencyKey,
        },
        guestItems: authenticated
          ? undefined
          : items.map((i) => ({
              productId: i.productId,
              variantId: i.variantId,
              quantity: i.quantity,
            })),
      });

      if (!res.success || !res.orderNumber) {
        toast.error(res.error || "Unable to place order.");
        return;
      }

      await clearLocalAfterCheckout();
      toast.success(`Order ${res.orderNumber} placed successfully!`);
      router.push(
        `/order-success?order=${encodeURIComponent(res.orderNumber)}${
          res.orderId ? `&id=${encodeURIComponent(res.orderId)}` : ""
        }`
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="container py-14 text-center text-soft-gray">
        Preparing checkout...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container py-20">
        <div className="luxury-surface mx-auto max-w-lg p-12 text-center space-y-4">
          <h1 className="font-serif text-3xl font-semibold">
            Your cart is empty
          </h1>
          <p className="text-sm text-soft-gray">
            Add products to your cart before proceeding to checkout.
          </p>
          <Button asChild>
            <Link href="/products">Explore Products</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handlePlaceOrder} className="container py-10 sm:py-14">
      <div className="mb-8 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Secure Checkout
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-warm-white">
          Complete Your Order
        </h1>
        {!user && (
          <p className="text-xs text-soft-gray pt-1">
            Already have an account?{" "}
            <Link
              href="/login?callbackUrl=/checkout"
              className="text-gold hover:underline"
            >
              Sign in
            </Link>{" "}
            to use saved addresses and track orders in your dashboard.
          </p>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* Contact Details */}
          <div className="luxury-surface p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-gold">
              1. Customer Details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Mobile Number (10 digits) *</Label>
                <Input
                  id="phone"
                  required
                  maxLength={10}
                  value={customerPhone}
                  onChange={(e) =>
                    setCustomerPhone(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="98XXXXXXXX"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
            </div>
          </div>

          {/* Fulfillment Method */}
          <div className="luxury-surface p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-gold">
              2. Delivery or Store Pickup
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {settings.deliveryEnabled && (
                <button
                  type="button"
                  onClick={() => setFulfillmentMethod("DELIVERY")}
                  className={cn(
                    "flex items-start gap-3 rounded-lg border p-4 text-left transition-colors",
                    fulfillmentMethod === "DELIVERY"
                      ? "border-gold bg-gold/10"
                      : "border-charcoal-border bg-obsidian hover:border-gold/40"
                  )}
                >
                  <Truck className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-warm-white text-sm">
                      Home Delivery
                    </p>
                    <p className="text-xs text-soft-gray mt-0.5">
                      {settings.deliveryCharge > 0
                        ? `Charge: ${formatCurrency(
                            settings.deliveryCharge,
                            settings.currencySymbol
                          )}`
                        : "Delivery charge confirmed by store"}
                    </p>
                  </div>
                </button>
              )}

              {settings.pickupEnabled && (
                <button
                  type="button"
                  onClick={() => setFulfillmentMethod("PICKUP")}
                  className={cn(
                    "flex items-start gap-3 rounded-lg border p-4 text-left transition-colors",
                    fulfillmentMethod === "PICKUP"
                      ? "border-gold bg-gold/10"
                      : "border-charcoal-border bg-obsidian hover:border-gold/40"
                  )}
                >
                  <Store className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-warm-white text-sm">
                      Store Pickup ({settings.city})
                    </p>
                    <p className="text-xs text-soft-gray mt-0.5">
                      Collect directly from {settings.addressLine1}
                    </p>
                  </div>
                </button>
              )}
            </div>

            {fulfillmentMethod === "DELIVERY" && (
              <div className="space-y-4 pt-3 border-t border-charcoal-border/70">
                {addresses.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-soft-gray">
                      Saved Addresses:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {addresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => selectSavedAddress(addr)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-obsidian px-3 py-1 text-xs text-champagne hover:bg-gold/10"
                        >
                          <MapPin className="h-3 w-3 text-gold" />
                          {addr.label} ({addr.city})
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="address">Full Delivery Address *</Label>
                  <Textarea
                    id="address"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="House / Street / Landmark"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      required
                      value={shippingCity}
                      onChange={(e) => setShippingCity(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="state">State *</Label>
                    <Input
                      id="state"
                      required
                      value={shippingState}
                      onChange={(e) => setShippingState(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="pincode">PIN Code *</Label>
                    <Input
                      id="pincode"
                      required
                      maxLength={6}
                      value={shippingPincode}
                      onChange={(e) =>
                        setShippingPincode(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="494001"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="luxury-surface p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-gold">
              3. Payment Method
            </h2>
            <div className="grid gap-3">
              {settings.codEnabled && (
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors",
                    paymentMethod === "COD"
                      ? "border-gold bg-gold/10"
                      : "border-charcoal-border bg-obsidian"
                  )}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="accent-[#C6A36A]"
                  />
                  <Wallet className="h-4 w-4 text-gold" />
                  <div>
                    <p className="text-sm font-medium text-warm-white">
                      Cash on Delivery (COD)
                    </p>
                    <p className="text-xs text-soft-gray">
                      Pay when your order is delivered.
                    </p>
                  </div>
                </label>
              )}

              {settings.payAtStoreEnabled && (
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors",
                    paymentMethod === "PAY_AT_STORE"
                      ? "border-gold bg-gold/10"
                      : "border-charcoal-border bg-obsidian"
                  )}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="PAY_AT_STORE"
                    checked={paymentMethod === "PAY_AT_STORE"}
                    onChange={() => setPaymentMethod("PAY_AT_STORE")}
                    className="accent-[#C6A36A]"
                  />
                  <Store className="h-4 w-4 text-gold" />
                  <div>
                    <p className="text-sm font-medium text-warm-white">
                      Pay at Store
                    </p>
                    <p className="text-xs text-soft-gray">
                      Pay when collecting your order from {settings.displayName}.
                    </p>
                  </div>
                </label>
              )}

              {settings.upiManualEnabled && (
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors",
                    paymentMethod === "UPI_MANUAL"
                      ? "border-gold bg-gold/10"
                      : "border-charcoal-border bg-obsidian"
                  )}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="UPI_MANUAL"
                    checked={paymentMethod === "UPI_MANUAL"}
                    onChange={() => setPaymentMethod("UPI_MANUAL")}
                    className="accent-[#C6A36A]"
                  />
                  <CheckCircle2 className="h-4 w-4 text-gold" />
                  <div>
                    <p className="text-sm font-medium text-warm-white">
                      UPI (Store Confirmation)
                    </p>
                    <p className="text-xs text-soft-gray">
                      {settings.upiId
                        ? `UPI ID: ${settings.upiId} (verified by store)`
                        : "Store team will share payment details on WhatsApp."}
                    </p>
                  </div>
                </label>
              )}
            </div>

            <div className="space-y-1.5 pt-2">
              <Label htmlFor="notes">Order Notes (optional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any colour/size preference or delivery instructions..."
              />
            </div>
          </div>
        </div>

        {/* Right Summary */}
        <aside className="lg:col-span-5">
          <div className="luxury-surface p-6 space-y-5 sticky top-28 border-gold/30">
            <h2 className="font-serif text-xl font-semibold text-warm-white">
              Order Summary
            </h2>

            <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-sm">
                  <img
                    src={item.imageUrl}
                    alt={item.productName}
                    className="h-12 w-12 rounded border border-charcoal-border object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-warm-white">
                      {item.productName}
                    </p>
                    <p className="text-xs text-soft-gray">
                      Qty {item.quantity}
                      {item.variantLabel ? ` • ${item.variantLabel}` : ""}
                    </p>
                  </div>
                  <span className="font-medium text-gold shrink-0">
                    {formatCurrency(item.lineTotal, settings.currencySymbol)}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="border-t border-charcoal-border pt-4 space-y-2">
              <Label htmlFor="coupon" className="flex items-center gap-1.5 text-xs">
                <Tag className="h-3.5 w-3.5 text-gold" /> Have a Coupon Code?
              </Label>
              <div className="flex gap-2">
                <Input
                  id="coupon"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter code"
                />
                <Button
                  type="button"
                  variant="goldOutline"
                  disabled={couponBusy}
                  onClick={handleApplyCoupon}
                >
                  Apply
                </Button>
              </div>
              {appliedCoupon && (
                <p className="text-xs text-emerald-400">
                  Coupon <strong>{appliedCoupon.code}</strong> applied (
                  -{formatCurrency(totals.discountAmount, settings.currencySymbol)}).
                </p>
              )}
            </div>

            <div className="space-y-2 text-sm border-y border-charcoal-border py-4">
              <div className="flex justify-between">
                <span className="text-soft-gray">Subtotal</span>
                <span>
                  {formatCurrency(totals.subtotal, settings.currencySymbol)}
                </span>
              </div>
              {totals.discountPaise > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount</span>
                  <span>
                    -{formatCurrency(totals.discountAmount, settings.currencySymbol)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-soft-gray">
                  {fulfillmentMethod === "PICKUP"
                    ? "Store Pickup"
                    : "Delivery Charge"}
                </span>
                <span>
                  {totals.deliveryPaise > 0
                    ? formatCurrency(totals.deliveryCharge, settings.currencySymbol)
                    : "₹0"}
                </span>
              </div>
              {settings.taxEnabled && totals.taxPaise > 0 && (
                <div className="flex justify-between">
                  <span className="text-soft-gray">
                    {settings.taxLabel} ({settings.taxRate}%)
                  </span>
                  <span>
                    {formatCurrency(totals.taxAmount, settings.currencySymbol)}
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-gold">
                {formatCurrency(totals.total, settings.currencySymbol)}
              </span>
            </div>

            <p className="text-[11px] text-soft-gray leading-relaxed">
              Final prices, stock availability, and coupons are securely verified
              and recalculated on our server when you place your order.
            </p>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={submitting}
            >
              {submitting ? "Placing Order..." : "Place Order"}
            </Button>
          </div>
        </aside>
      </div>
    </form>
  );
}
