"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, requireUser } from "@/lib/auth-guards";
import { canCustomerCancelOrder } from "@/lib/rbac";
import { contactEnquirySchema, reviewSchema } from "@/lib/validations/store";
import { checkRateLimit } from "@/lib/security";

export async function cancelCustomerOrderAction(
  orderId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await requireUser();
    const trimmedReason = reason.trim().slice(0, 300) || "Cancelled by customer";

    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id: orderId, userId: user.id },
        include: { items: true },
      });

      if (!order) {
        throw new Error("Order not found.");
      }

      if (!canCustomerCancelOrder(order.status)) {
        throw new Error(
          "This order can no longer be cancelled online. Please contact the store on WhatsApp."
        );
      }

      await tx.order.update({
        where: { id: order.id },
        data: {
          status: "CANCELLED",
          cancellationReason: trimmedReason,
          cancelledAt: new Date(),
        },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: order.status,
          toStatus: "CANCELLED",
          note: trimmedReason,
          changedById: user.id,
        },
      });

      // Safely restock items
      for (const item of order.items) {
        if (!item.productId) continue;
        if (item.variantId) {
          const variant = await tx.productVariant.findUnique({
            where: { id: item.variantId },
          });
          if (variant) {
            await tx.productVariant.update({
              where: { id: variant.id },
              data: { stock: { increment: item.quantity } },
            });
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
            await tx.inventoryLedger.create({
              data: {
                productId: item.productId,
                variantId: variant.id,
                changeQuantity: item.quantity,
                previousStock: variant.stock,
                newStock: variant.stock + item.quantity,
                reason: "ORDER_CANCELLED",
                referenceType: "ORDER",
                referenceId: order.id,
                note: `Restocked from cancelled order ${order.orderNumber}`,
                createdById: user.id,
              },
            });
          }
        } else {
          const product = await tx.product.findUnique({
            where: { id: item.productId },
          });
          if (product) {
            await tx.product.update({
              where: { id: product.id },
              data: { stock: { increment: item.quantity } },
            });
            await tx.inventoryLedger.create({
              data: {
                productId: product.id,
                changeQuantity: item.quantity,
                previousStock: product.stock,
                newStock: product.stock + item.quantity,
                reason: "ORDER_CANCELLED",
                referenceType: "ORDER",
                referenceId: order.id,
                note: `Restocked from cancelled order ${order.orderNumber}`,
                createdById: user.id,
              },
            });
          }
        }
      }
    });

    revalidatePath(`/account/orders/${orderId}`);
    revalidatePath("/account/orders");
    revalidatePath("/admin/orders");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to cancel order.",
    };
  }
}

export async function submitProductReviewAction(
  input: unknown
): Promise<{ success: boolean; error?: string; message?: string }> {
  try {
    const user = await requireUser();
    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid review.",
      };
    }

    const { productId, rating, title, comment } = parsed.data;

    const purchased = await prisma.orderItem.findFirst({
      where: {
        productId,
        order: { userId: user.id, status: "DELIVERED" },
      },
    });

    await prisma.productReview.upsert({
      where: {
        productId_userId: {
          productId,
          userId: user.id,
        },
      },
      update: {
        rating,
        title: title || null,
        comment,
        isVerifiedPurchase: !!purchased,
        isApproved: false,
      },
      create: {
        productId,
        userId: user.id,
        rating,
        title: title || null,
        comment,
        isVerifiedPurchase: !!purchased,
        isApproved: false,
      },
    });

    revalidatePath("/admin/reviews");
    return {
      success: true,
      message: "Thank you! Your review has been submitted for approval.",
    };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Please sign in to submit a review.",
    };
  }
}

export async function submitContactEnquiryAction(
  input: unknown
): Promise<{ success: boolean; error?: string; message?: string }> {
  const parsed = contactEnquirySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Please check your enquiry details.",
    };
  }

  const limit = checkRateLimit(`contact:${parsed.data.phone}`, 5, 60_000 * 10);
  if (!limit.allowed) {
    return {
      success: false,
      error: "Too many messages submitted. Please reach out on WhatsApp.",
    };
  }

  try {
    await prisma.contactEnquiry.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email || null,
        phone: parsed.data.phone,
        subject: parsed.data.subject || null,
        message: parsed.data.message,
      },
    });

    return {
      success: true,
      message:
        "Your message has been saved. Our store team will respond promptly.",
    };
  } catch {
    return {
      success: false,
      error: "Unable to send your message right now. Please contact us on WhatsApp.",
    };
  }
}

export async function recordRecentlyViewedAction(productId: string) {
  try {
    const user = await getCurrentUser();
    if (!user) return;
    await prisma.recentlyViewed.upsert({
      where: {
        userId_productId: { userId: user.id, productId },
      },
      update: { viewedAt: new Date() },
      create: { userId: user.id, productId },
    });
  } catch {
    // Non-critical tracking; ignore silently
  }
}
