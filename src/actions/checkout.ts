"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-guards";
import { getStoreSettings } from "@/lib/settings";
import { checkoutSchema } from "@/lib/validations/store";
import {
  calculateOrderTotals,
  fromPaise,
  getEffectivePricePaise,
  toPaise,
} from "@/lib/money";
import { generateOrderNumber } from "@/lib/utils";
import { checkRateLimit } from "@/lib/security";

export interface CouponValidationResult {
  valid: boolean;
  error?: string;
  code?: string;
  discountPaise?: number;
  discountAmount?: number;
  description?: string | null;
}

export async function validateCouponForSubtotal(
  rawCode: string,
  subtotalPaise: number,
  userId?: string | null
): Promise<CouponValidationResult> {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, error: "Please enter a coupon code." };
  }

  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) {
    return { valid: false, error: "Invalid or inactive coupon code." };
  }

  const now = new Date();
  if (now < coupon.startDate) {
    return { valid: false, error: "This coupon is not active yet." };
  }
  if (now > coupon.expiryDate) {
    return { valid: false, error: "This coupon has expired." };
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, error: "This coupon usage limit has been reached." };
  }

  const minPaise = toPaise(coupon.minOrderAmount);
  if (subtotalPaise < minPaise) {
    return {
      valid: false,
      error: `Minimum order value of ₹${fromPaise(minPaise)} is required for this coupon.`,
    };
  }

  if (userId && coupon.perUserLimit !== null) {
    const usedByUser = await prisma.couponUsage.count({
      where: { couponId: coupon.id, userId },
    });
    if (usedByUser >= coupon.perUserLimit) {
      return {
        valid: false,
        error: "You have already used this coupon the maximum number of times.",
      };
    }
  }

  let discountPaise = 0;
  if (coupon.discountType === "PERCENTAGE") {
    const pct = Number(coupon.discountValue);
    discountPaise = Math.round((subtotalPaise * pct) / 100);
    if (coupon.maxDiscount !== null) {
      discountPaise = Math.min(discountPaise, toPaise(coupon.maxDiscount));
    }
  } else {
    discountPaise = toPaise(coupon.discountValue);
  }

  discountPaise = Math.min(discountPaise, subtotalPaise);

  return {
    valid: true,
    code: coupon.code,
    discountPaise,
    discountAmount: discountPaise / 100,
    description: coupon.description,
  };
}

export async function previewCouponAction(
  code: string,
  subtotalRupees: number
): Promise<CouponValidationResult> {
  const user = await getCurrentUser();
  return validateCouponForSubtotal(code, toPaise(subtotalRupees), user?.id);
}

export async function placeOrderAction(params: {
  formData: unknown;
  guestItems?: Array<{
    productId: string;
    variantId?: string | null;
    quantity: number;
  }>;
}): Promise<{
  success: boolean;
  error?: string;
  orderNumber?: string;
  orderId?: string;
}> {
  const parsed = checkoutSchema.safeParse(params.formData);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Please check your checkout details.",
    };
  }

  const data = parsed.data;
  const user = await getCurrentUser();
  const settings = await getStoreSettings();

  // Basic abuse / rapid duplicate protection
  const limit = checkRateLimit(
    `checkout:${user?.id ?? data.customerPhone}`,
    8,
    60_000 * 5
  );
  if (!limit.allowed) {
    return {
      success: false,
      error: "Too many checkout requests. Please wait a minute before trying again.",
    };
  }

  // Enforce configurable fulfillment & payment methods
  if (data.fulfillmentMethod === "DELIVERY" && !settings.deliveryEnabled) {
    return {
      success: false,
      error: "Home delivery is currently unavailable. Please choose store pickup.",
    };
  }
  if (data.fulfillmentMethod === "PICKUP" && !settings.pickupEnabled) {
    return {
      success: false,
      error: "Store pickup is currently unavailable.",
    };
  }
  if (data.paymentMethod === "COD" && !settings.codEnabled) {
    return { success: false, error: "Cash on Delivery is currently disabled." };
  }
  if (data.paymentMethod === "PAY_AT_STORE" && !settings.payAtStoreEnabled) {
    return { success: false, error: "Pay at Store is currently disabled." };
  }
  if (data.paymentMethod === "UPI_MANUAL" && !settings.upiManualEnabled) {
    return { success: false, error: "UPI payment option is not enabled." };
  }

  try {
    // Idempotency check prevents duplicate order submissions
    const existingOrder = await prisma.order.findUnique({
      where: { idempotencyKey: data.idempotencyKey },
      select: { id: true, orderNumber: true },
    });
    if (existingOrder) {
      return {
        success: true,
        orderId: existingOrder.id,
        orderNumber: existingOrder.orderNumber,
      };
    }

    const result = await prisma.$transaction(async (tx) => {
      // Load authoritative line items strictly from DB (logged-in cart or guest item IDs)
      let requestedLines: Array<{
        productId: string;
        variantId: string | null;
        quantity: number;
      }> = [];

      if (user) {
        const cart = await tx.cart.findUnique({
          where: { userId: user.id },
          include: { items: true },
        });
        if (!cart || cart.items.length === 0) {
          throw new Error("Your cart is empty.");
        }
        requestedLines = cart.items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        }));
      } else {
        if (!params.guestItems || params.guestItems.length === 0) {
          throw new Error("Your cart is empty.");
        }
        requestedLines = params.guestItems.map((i) => ({
          productId: i.productId,
          variantId: i.variantId ?? null,
          quantity: Math.max(1, Math.min(99, Math.floor(i.quantity))),
        }));
      }

      // Fetch live products & variants and validate stock + compute authoritative prices
      const resolvedItems: Array<{
        productId: string;
        variantId: string | null;
        productName: string;
        productSku: string;
        variantLabel: string | null;
        imageUrl: string | null;
        regularPrice: Prisma.Decimal;
        salePrice: Prisma.Decimal | null;
        unitPricePaise: number;
        quantity: number;
        previousStock: number;
      }> = [];

      for (const line of requestedLines) {
        const product = await tx.product.findUnique({
          where: { id: line.productId },
          include: {
            variants: true,
            images: {
              orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
              take: 1,
            },
          },
        });

        if (!product || !product.isActive) {
          throw new Error("One or more items in your cart are no longer available.");
        }

        if (line.variantId) {
          const variant = product.variants.find(
            (v) => v.id === line.variantId && v.isActive
          );
          if (!variant) {
            throw new Error(`Selected variant for "${product.name}" is unavailable.`);
          }
          if (variant.stock < line.quantity) {
            throw new Error(
              `Insufficient stock for "${product.name}" (${variant.name}: ${variant.value}). Available: ${variant.stock}.`
            );
          }

          const reg = variant.regularPrice ?? product.regularPrice;
          const sale = variant.salePrice ?? product.salePrice;
          const unitPaise = getEffectivePricePaise(reg, sale);

          resolvedItems.push({
            productId: product.id,
            variantId: variant.id,
            productName: product.name,
            productSku: variant.sku,
            variantLabel: `${variant.name}: ${variant.value}`,
            imageUrl: variant.imageUrl || product.images[0]?.url || null,
            regularPrice: reg,
            salePrice: sale,
            unitPricePaise: unitPaise,
            quantity: line.quantity,
            previousStock: variant.stock,
          });
        } else {
          if (product.stock < line.quantity) {
            throw new Error(
              `Insufficient stock for "${product.name}". Available: ${product.stock}.`
            );
          }
          const unitPaise = getEffectivePricePaise(
            product.regularPrice,
            product.salePrice
          );
          resolvedItems.push({
            productId: product.id,
            variantId: null,
            productName: product.name,
            productSku: product.sku,
            variantLabel: null,
            imageUrl: product.images[0]?.url || null,
            regularPrice: product.regularPrice,
            salePrice: product.salePrice,
            unitPricePaise: unitPaise,
            quantity: line.quantity,
            previousStock: product.stock,
          });
        }
      }

      // Compute subtotal strictly on server
      const subtotalPaise = resolvedItems.reduce(
        (sum, i) => sum + i.unitPricePaise * i.quantity,
        0
      );

      if (
        settings.minOrderValue > 0 &&
        subtotalPaise < toPaise(settings.minOrderValue)
      ) {
        throw new Error(
          `Minimum order value is ₹${settings.minOrderValue}.`
        );
      }

      // Validate coupon strictly on server
      let couponId: string | null = null;
      let couponCode: string | null = null;
      let couponDiscountPaise = 0;

      if (data.couponCode && data.couponCode.trim()) {
        const couponCheck = await validateCouponForSubtotal(
          data.couponCode,
          subtotalPaise,
          user?.id
        );
        if (!couponCheck.valid) {
          throw new Error(couponCheck.error || "Invalid coupon code.");
        }
        const couponRecord = await tx.coupon.findUnique({
          where: { code: couponCheck.code! },
        });
        if (couponRecord) {
          couponId = couponRecord.id;
          couponCode = couponRecord.code;
          couponDiscountPaise = couponCheck.discountPaise ?? 0;
        }
      }

      const totals = calculateOrderTotals({
        items: resolvedItems.map((i) => ({
          regularPrice: i.regularPrice,
          salePrice: i.salePrice,
          quantity: i.quantity,
        })),
        couponDiscountPaise,
        deliveryCharge: settings.deliveryCharge,
        freeDeliveryThreshold: settings.freeDeliveryThreshold,
        fulfillmentMethod: data.fulfillmentMethod,
        taxEnabled: settings.taxEnabled,
        taxRate: settings.taxRate,
      });

      // Safely decrement stock & write inventory ledger entries inside the same transaction
      for (const item of resolvedItems) {
        if (item.variantId) {
          const updated = await tx.productVariant.updateMany({
            where: { id: item.variantId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (updated.count === 0) {
            throw new Error(`Stock changed for "${item.productName}". Please retry.`);
          }
          // Also keep parent product stock in sync when variants exist
          await tx.product.updateMany({
            where: { id: item.productId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
        } else {
          const updated = await tx.product.updateMany({
            where: { id: item.productId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (updated.count === 0) {
            throw new Error(`Stock changed for "${item.productName}". Please retry.`);
          }
        }
      }

      const orderNumber = generateOrderNumber();

      const order = await tx.order.create({
        data: {
          orderNumber,
          idempotencyKey: data.idempotencyKey,
          userId: user?.id ?? null,
          status: "PENDING",
          fulfillmentMethod: data.fulfillmentMethod,
          paymentMethod: data.paymentMethod,
          paymentStatus: "PENDING",
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone,
          shippingAddress:
            data.fulfillmentMethod === "DELIVERY" ? data.shippingAddress : null,
          shippingCity:
            data.fulfillmentMethod === "DELIVERY" ? data.shippingCity : null,
          shippingState:
            data.fulfillmentMethod === "DELIVERY" ? data.shippingState : null,
          shippingPincode:
            data.fulfillmentMethod === "DELIVERY" ? data.shippingPincode : null,
          notes: data.notes || null,
          subtotal: new Prisma.Decimal(totals.subtotal),
          discountAmount: new Prisma.Decimal(totals.discountAmount),
          deliveryCharge: new Prisma.Decimal(totals.deliveryCharge),
          taxAmount: new Prisma.Decimal(totals.taxAmount),
          total: new Prisma.Decimal(totals.total),
          couponId,
          couponCode,
          items: {
            create: resolvedItems.map((i) => ({
              productId: i.productId,
              variantId: i.variantId,
              productName: i.productName,
              productSku: i.productSku,
              variantLabel: i.variantLabel,
              imageUrl: i.imageUrl,
              regularPrice: i.regularPrice,
              unitPrice: new Prisma.Decimal(fromPaise(i.unitPricePaise)),
              quantity: i.quantity,
              totalPrice: new Prisma.Decimal(
                fromPaise(i.unitPricePaise * i.quantity)
              ),
            })),
          },
          statusHistory: {
            create: {
              fromStatus: null,
              toStatus: "PENDING",
              note: `Order placed via website (${data.fulfillmentMethod === "PICKUP" ? "Store Pickup" : "Delivery"})`,
              changedById: user?.id ?? null,
            },
          },
        },
      });

      // Ledger records
      for (const item of resolvedItems) {
        await tx.inventoryLedger.create({
          data: {
            productId: item.productId,
            variantId: item.variantId,
            changeQuantity: -item.quantity,
            previousStock: item.previousStock,
            newStock: item.previousStock - item.quantity,
            reason: "ORDER_PLACED",
            referenceType: "ORDER",
            referenceId: order.id,
            note: `Order ${orderNumber}`,
            createdById: user?.id ?? null,
          },
        });
      }

      // Coupon usage tracking
      if (couponId && couponDiscountPaise > 0) {
        await tx.coupon.update({
          where: { id: couponId },
          data: { usedCount: { increment: 1 } },
        });
        await tx.couponUsage.create({
          data: {
            couponId,
            orderId: order.id,
            userId: user?.id ?? null,
            discount: new Prisma.Decimal(fromPaise(couponDiscountPaise)),
          },
        });
      }

      // Clear logged-in user's cart
      if (user) {
        const cart = await tx.cart.findUnique({ where: { userId: user.id } });
        if (cart) {
          await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
        }
      }

      return order;
    });

    revalidatePath("/cart");
    revalidatePath("/account/orders");
    revalidatePath("/admin/orders");
    revalidatePath("/admin");

    return {
      success: true,
      orderId: result.id,
      orderNumber: result.orderNumber,
    };
  } catch (error) {
    console.error("Place order error:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to place order right now. Please try again.",
    };
  }
}
